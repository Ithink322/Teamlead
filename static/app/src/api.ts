import { invoke, view } from "@forge/bridge";
import type { AutoAssignResponse, ListProjectsResponse, ProjectData } from "./types";

type ForgeContext = {
  extension?: {
    project?: {
      key?: string;
    };
  };
};

export const getCurrentProjectKey = async (): Promise<string | undefined> => {
  const context = (await view.getContext()) as ForgeContext;

  return context.extension?.project?.key;
};

export const listProjects = async (): Promise<ListProjectsResponse> => {
  return invoke("listProjects");
};

export const getProjectData = async (projectKey: string): Promise<ProjectData> => {
  return invoke("getProjectData", { projectKey });
};

export const assignIssue = async (issueKey: string, accountId: string): Promise<void> => {
  await invoke("assignIssue", { issueKey, accountId });
};

export const updatePriority = async (issueKey: string, priorityName: "Medium" | "High"): Promise<void> => {
  await invoke("updatePriority", { issueKey, priorityName });
};

export const autoAssignUnassigned = async (projectKey: string): Promise<AutoAssignResponse> => {
  return invoke("autoAssignUnassigned", { projectKey });
};
