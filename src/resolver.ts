import Resolver from "@forge/resolver";
import api, { route } from "@forge/api";
import type {
  AssignIssuePayload,
  AutoAssignPayload,
  AutoAssignResponse,
  GetProjectDataPayload,
  Issue,
  IssueProblem,
  JiraUser,
  ListProjectsResponse,
  Priority,
  Project,
  ProjectData,
  TeamMember,
  UpdatePriorityPayload
} from "./types";

type JiraProjectSearchResponse = {
  values: Array<{
    id: string;
    key: string;
    name: string;
  }>;
};

type JiraAvatarUrls = {
  "16x16"?: string;
  "24x24"?: string;
  "32x32"?: string;
  "48x48"?: string;
};

type JiraUserResponse = {
  accountId: string;
  displayName: string;
  active: boolean;
  avatarUrls?: JiraAvatarUrls;
};

type JiraPriorityResponse = {
  id: string;
  name: string;
};

type JiraRequestInit = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: string;
  headers?: Record<string, string>;
};

type JiraIssueRecord = {
  id: string;
  key: string;
  fields: {
    summary: string;
    status: {
      name: string;
      statusCategory?: {
        key: string;
      };
    };
    assignee: JiraUserResponse | null;
    priority: JiraPriorityResponse | null;
    duedate: string | null;
  };
};

type JiraJqlSearchResponse = {
  issues: JiraIssueRecord[];
  nextPageToken?: string;
  isLast?: boolean;
};

const resolver = new Resolver();
const DUE_SOON_DAYS = 3;
const LOW_PRIORITIES = new Set(["low", "lowest"]);

const requestJiraJson = async <T>(path: ReturnType<typeof route>, init?: JiraRequestInit): Promise<T> => {
  const response = await api.asUser().requestJira(path, {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    ...init
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Jira API error ${response.status}: ${text}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

const toUser = (user: JiraUserResponse): JiraUser => ({
  accountId: user.accountId,
  displayName: user.displayName,
  active: user.active,
  avatarUrl: user.avatarUrls?.["48x48"] ?? user.avatarUrls?.["32x32"]
});

const isDueSoon = (dueDate: string | null): boolean => {
  if (!dueDate) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(`${dueDate}T00:00:00.000Z`);
  const diffInDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  return diffInDays >= 0 && diffInDays <= DUE_SOON_DAYS;
};

const getProblems = (issue: JiraIssueRecord): IssueProblem[] => {
  const problems: IssueProblem[] = [];
  const priorityName = issue.fields.priority?.name.toLowerCase();

  if (!issue.fields.assignee) {
    problems.push("unassigned");
  }

  if (priorityName && LOW_PRIORITIES.has(priorityName) && isDueSoon(issue.fields.duedate)) {
    problems.push("lowPriorityDueSoon");
  }

  return problems;
};

const toIssue = (issue: JiraIssueRecord): Issue => ({
  id: issue.id,
  key: issue.key,
  summary: issue.fields.summary,
  status: issue.fields.status.name,
  assignee: issue.fields.assignee ? toUser(issue.fields.assignee) : null,
  priority: issue.fields.priority
    ? {
        id: issue.fields.priority.id,
        name: issue.fields.priority.name
      }
    : null,
  dueDate: issue.fields.duedate,
  problems: getProblems(issue)
});

const getProjectIssues = async (projectKey: string): Promise<Issue[]> => {
  const jql = `project = ${projectKey} ORDER BY updated DESC`;
  const maxResults = 100;
  const issues: JiraIssueRecord[] = [];
  let nextPageToken: string | undefined;

  do {
    const data = await requestJiraJson<JiraJqlSearchResponse>(route`/rest/api/3/search/jql`, {
      method: "POST",
      body: JSON.stringify({
        jql,
        maxResults,
        fields: ["summary", "status", "assignee", "priority", "duedate"],
        ...(nextPageToken ? { nextPageToken } : {})
      })
    });

    issues.push(...(data.issues ?? []));
    nextPageToken = data.isLast ? undefined : data.nextPageToken;
  } while (nextPageToken);

  return issues.map(toIssue);
};

const getAssignableUsers = async (projectKey: string): Promise<JiraUser[]> => {
  const users = await requestJiraJson<JiraUserResponse[]>(
    route`/rest/api/3/user/assignable/search?project=${projectKey}&maxResults=100`
  );

  return users.filter((user) => user.active).map(toUser);
};

const getPriorities = async (): Promise<Priority[]> => {
  const priorities = await requestJiraJson<JiraPriorityResponse[]>(route`/rest/api/3/priority`);

  return priorities.map((priority) => ({
    id: priority.id,
    name: priority.name
  }));
};

const buildTeam = (members: JiraUser[], issues: Issue[]): TeamMember[] => {
  return members.map((member) => {
    const assignedIssues = issues.filter((issue) => issue.assignee?.accountId === member.accountId);

    return {
      ...member,
      assignedIssues: assignedIssues.length,
      activityScore: Math.min(100, member.active ? 35 + assignedIssues.length * 15 : 0)
    };
  });
};

resolver.define("listProjects", async (): Promise<ListProjectsResponse> => {
  const data = await requestJiraJson<JiraProjectSearchResponse>(
    route`/rest/api/3/project/search?maxResults=50&orderBy=name`
  );

  const projects: Project[] = data.values.map((project) => ({
    id: project.id,
    key: project.key,
    name: project.name
  }));

  return { projects };
});

resolver.define("getProjectData", async ({ payload }): Promise<ProjectData> => {
  const { projectKey } = payload as GetProjectDataPayload;
  const [issues, team, priorities] = await Promise.all([
    getProjectIssues(projectKey),
    getAssignableUsers(projectKey),
    getPriorities()
  ]);

  return {
    issues,
    team: buildTeam(team, issues),
    priorities,
    stats: {
      totalIssues: issues.length,
      unassignedIssues: issues.filter((issue) => issue.problems.includes("unassigned")).length,
      lowPriorityDueSoonIssues: issues.filter((issue) => issue.problems.includes("lowPriorityDueSoon")).length,
      doneIssues: issues.filter((issue) => issue.status.toLowerCase() === "done").length
    }
  };
});

resolver.define("assignIssue", async ({ payload }): Promise<void> => {
  const { issueKey, accountId } = payload as AssignIssuePayload;

  await requestJiraJson<void>(route`/rest/api/3/issue/${issueKey}/assignee`, {
    method: "PUT",
    body: JSON.stringify({ accountId })
  });
});

resolver.define("updatePriority", async ({ payload }): Promise<void> => {
  const { issueKey, priorityName } = payload as UpdatePriorityPayload;

  await requestJiraJson<void>(route`/rest/api/3/issue/${issueKey}`, {
    method: "PUT",
    body: JSON.stringify({
      fields: {
        priority: {
          name: priorityName
        }
      }
    })
  });
});

resolver.define("autoAssignUnassigned", async ({ payload }): Promise<AutoAssignResponse> => {
  const { projectKey } = payload as AutoAssignPayload;
  const [issues, members] = await Promise.all([getProjectIssues(projectKey), getAssignableUsers(projectKey)]);
  const activeMembers = members.filter((member) => member.active);

  if (activeMembers.length === 0) {
    throw new Error("No active assignable project members found.");
  }

  const unassignedIssues = issues.filter((issue) => issue.problems.includes("unassigned"));
  const updated: AutoAssignResponse["updated"] = [];

  await Promise.all(
    unassignedIssues.map(async (issue) => {
      const assignee = activeMembers[Math.floor(Math.random() * activeMembers.length)];

      await requestJiraJson<void>(route`/rest/api/3/issue/${issue.key}/assignee`, {
        method: "PUT",
        body: JSON.stringify({ accountId: assignee.accountId })
      });

      updated.push({
        issueKey: issue.key,
        accountId: assignee.accountId
      });
    })
  );

  return { updated };
});

export const handler = resolver.getDefinitions();
