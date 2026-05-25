import { create } from "zustand";
import * as api from "./api";
import type { Issue, JiraUser, Project, ProjectData, TeamMember } from "./types";

type LoadingKey = "projects" | "projectData" | "autoAssign";

type AppState = {
  projects: Project[];
  selectedProjectKey: string;
  data: ProjectData | null;
  loading: Partial<Record<LoadingKey, boolean>>;
  actionLoading: Record<string, boolean>;
  error: string | null;
  initialize: () => Promise<void>;
  selectProject: (projectKey: string) => Promise<void>;
  reloadProjectData: (silent?: boolean) => Promise<void>;
  assignIssue: (issueKey: string, member: JiraUser) => Promise<void>;
  updateIssuePriority: (issueKey: string, priorityName: "Medium" | "High") => Promise<void>;
  autoAssignUnassigned: () => Promise<void>;
  clearError: () => void;
};

const getErrorMessage = (error: unknown): string => {
  return error instanceof Error ? error.message : "Unexpected error";
};

const setIssueAssignee = (issues: Issue[], issueKey: string, member: JiraUser): Issue[] => {
  return issues.map((issue) =>
    issue.key === issueKey
      ? {
          ...issue,
          assignee: member,
          problems: issue.problems.filter((problem) => problem !== "unassigned")
        }
      : issue
  );
};

const recomputeTeam = (team: TeamMember[], issues: Issue[]): TeamMember[] => {
  return team.map((member) => {
    const assignedIssues = issues.filter((issue) => issue.assignee?.accountId === member.accountId).length;

    return {
      ...member,
      assignedIssues,
      activityScore: Math.min(100, member.active ? 35 + assignedIssues * 15 : 0)
    };
  });
};

export const useAppStore = create<AppState>((set, get) => ({
  projects: [],
  selectedProjectKey: "",
  data: null,
  loading: {},
  actionLoading: {},
  error: null,

  initialize: async () => {
    set({ loading: { ...get().loading, projects: true }, error: null });

    try {
      const [contextProjectKey, projectResponse] = await Promise.all([api.getCurrentProjectKey(), api.listProjects()]);
      const selectedProjectKey = contextProjectKey ?? projectResponse.projects[0]?.key ?? "";

      set({
        projects: projectResponse.projects,
        selectedProjectKey,
        loading: { ...get().loading, projects: false }
      });

      if (selectedProjectKey) {
        await get().reloadProjectData();
      }
    } catch (error) {
      set({ error: getErrorMessage(error), loading: { ...get().loading, projects: false } });
    }
  },

  selectProject: async (projectKey) => {
    set({ selectedProjectKey: projectKey });
    await get().reloadProjectData();
  },

  reloadProjectData: async (silent = false) => {
    const projectKey = get().selectedProjectKey;

    if (!projectKey) {
      return;
    }

    if (!silent) {
      set({ loading: { ...get().loading, projectData: true }, error: null });
    }

    try {
      const data = await api.getProjectData(projectKey);
      set({ data, loading: { ...get().loading, projectData: false } });
    } catch (error) {
      set({ error: getErrorMessage(error), loading: { ...get().loading, projectData: false } });
    }
  },

  assignIssue: async (issueKey, member) => {
    const previousData = get().data;

    if (!previousData) {
      return;
    }

    const issues = setIssueAssignee(previousData.issues, issueKey, member);
    set({
      data: {
        ...previousData,
        issues,
        team: recomputeTeam(previousData.team, issues),
        stats: {
          ...previousData.stats,
          unassignedIssues: issues.filter((issue) => issue.problems.includes("unassigned")).length
        }
      },
      actionLoading: { ...get().actionLoading, [`assign-${issueKey}`]: true },
      error: null
    });

    try {
      await api.assignIssue(issueKey, member.accountId);
      await get().reloadProjectData();
    } catch (error) {
      set({ data: previousData, error: getErrorMessage(error) });
    } finally {
      const { [`assign-${issueKey}`]: _finished, ...rest } = get().actionLoading;
      set({ actionLoading: rest });
    }
  },

  updateIssuePriority: async (issueKey, priorityName) => {
    const previousData = get().data;

    if (!previousData) {
      return;
    }

    const issues = previousData.issues.map((issue) =>
      issue.key === issueKey
        ? {
            ...issue,
            priority: previousData.priorities.find((priority) => priority.name === priorityName) ?? {
              id: priorityName,
              name: priorityName
            },
            problems: issue.problems.filter((problem) => problem !== "lowPriorityDueSoon")
          }
        : issue
    );

    set({
      data: {
        ...previousData,
        issues,
        stats: {
          ...previousData.stats,
          lowPriorityDueSoonIssues: issues.filter((issue) => issue.problems.includes("lowPriorityDueSoon")).length
        }
      },
      actionLoading: { ...get().actionLoading, [`priority-${issueKey}`]: true },
      error: null
    });

    try {
      await api.updatePriority(issueKey, priorityName);
      await get().reloadProjectData();
    } catch (error) {
      set({ data: previousData, error: getErrorMessage(error) });
    } finally {
      const { [`priority-${issueKey}`]: _finished, ...rest } = get().actionLoading;
      set({ actionLoading: rest });
    }
  },

  autoAssignUnassigned: async () => {
    const previousData = get().data;
    const projectKey = get().selectedProjectKey;

    if (!previousData || !projectKey) {
      return;
    }

    const activeMembers = previousData.team.filter((member) => member.active);

    if (activeMembers.length === 0) {
      set({ error: "No active team members available for auto-assign." });
      return;
    }

    let nextMemberIndex = 0;
    const issues = previousData.issues.map((issue) => {
      if (!issue.problems.includes("unassigned")) {
        return issue;
      }

      const member = activeMembers[nextMemberIndex % activeMembers.length];
      nextMemberIndex += 1;

      return {
        ...issue,
        assignee: member,
        problems: issue.problems.filter((problem) => problem !== "unassigned")
      };
    });

    set({
      data: {
        ...previousData,
        issues,
        team: recomputeTeam(previousData.team, issues),
        stats: {
          ...previousData.stats,
          unassignedIssues: 0
        }
      },
      loading: { ...get().loading, autoAssign: true },
      error: null
    });

    try {
      await api.autoAssignUnassigned(projectKey);
      await get().reloadProjectData();
    } catch (error) {
      set({ data: previousData, error: getErrorMessage(error) });
    } finally {
      set({ loading: { ...get().loading, autoAssign: false } });
    }
  },

  clearError: () => set({ error: null })
}));
