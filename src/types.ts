export type Project = {
  id: string;
  key: string;
  name: string;
};

export type JiraUser = {
  accountId: string;
  displayName: string;
  active: boolean;
  avatarUrl?: string;
};

export type Priority = {
  id: string;
  name: string;
};

export type IssueProblem = "unassigned" | "lowPriorityDueSoon";

export type Issue = {
  id: string;
  key: string;
  summary: string;
  status: string;
  assignee: JiraUser | null;
  priority: Priority | null;
  dueDate: string | null;
  problems: IssueProblem[];
};

export type ProjectStats = {
  totalIssues: number;
  unassignedIssues: number;
  lowPriorityDueSoonIssues: number;
  doneIssues: number;
};

export type TeamMember = JiraUser & {
  assignedIssues: number;
  activityScore: number;
};

export type ProjectData = {
  issues: Issue[];
  team: TeamMember[];
  stats: ProjectStats;
  priorities: Priority[];
};

export type ListProjectsResponse = {
  projects: Project[];
};

export type GetProjectDataPayload = {
  projectKey: string;
};

export type AssignIssuePayload = {
  issueKey: string;
  accountId: string;
};

export type UpdatePriorityPayload = {
  issueKey: string;
  priorityName: "Medium" | "High";
};

export type AutoAssignPayload = {
  projectKey: string;
};

export type AutoAssignResponse = {
  updated: Array<{
    issueKey: string;
    accountId: string;
  }>;
};
