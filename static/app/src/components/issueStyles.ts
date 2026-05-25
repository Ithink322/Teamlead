import type { Issue } from "../types";

export const POLL_INTERVAL_MS = 20_000;

export const problemLabel = {
  unassigned: "No assignee",
  lowPriorityDueSoon: "Low priority + due soon"
} as const;

export const colors = {
  redRow: "#ffcdd2",
  redText: "#c62828",
  redBorder: "#e53935",
  yellowRow: "#fffde7",
  yellowText: "#f9a825",
  yellowBorder: "#ffee58"
} as const;

export const getIssueRowSx = (issue: Issue) => {
  if (issue.problems.includes("unassigned")) {
    return {
      bgcolor: colors.redRow,
      borderLeft: `4px solid ${colors.redBorder}`
    };
  }

  if (issue.problems.includes("lowPriorityDueSoon")) {
    return {
      bgcolor: colors.yellowRow,
      borderLeft: `4px solid ${colors.yellowBorder}`
    };
  }

  return {};
};

export const getProblemChipSx = (problem: Issue["problems"][number]) => {
  if (problem === "unassigned") {
    return {
      borderColor: colors.redBorder,
      color: colors.redText,
      bgcolor: colors.redRow,
      "& .MuiChip-icon": { color: colors.redText }
    };
  }

  if (problem === "lowPriorityDueSoon") {
    return {
      borderColor: colors.yellowBorder,
      color: colors.yellowText,
      bgcolor: colors.yellowRow,
      "& .MuiChip-icon": { color: colors.yellowText }
    };
  }

  return undefined;
};
