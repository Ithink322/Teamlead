import { useEffect, useMemo, useState } from "react";
import { Alert, Box, Chip, Container, LinearProgress, Paper, Snackbar, Stack, Tab, Tabs } from "@mui/material";
import GroupIcon from "@mui/icons-material/Group";
import type { Issue, JiraUser } from "./types";
import { useAppStore } from "./store";
import { AppHeader } from "./components/AppHeader";
import { AutoAssignDialog, AssignIssueDialog, PriorityDialog } from "./components/IssueDialogs";
import { IssuesTable } from "./components/IssuesTable";
import { POLL_INTERVAL_MS } from "./components/issueStyles";
import { ProjectStatsPanel } from "./components/ProjectStatsPanel";
import { TeamPanel } from "./components/TeamPanel";

export const App = () => {
  const {
    projects,
    selectedProjectKey,
    data,
    loading,
    actionLoading,
    error,
    initialize,
    selectProject,
    reloadProjectData,
    assignIssue,
    updateIssuePriority,
    autoAssignUnassigned,
    clearError
  } = useAppStore();
  const [tab, setTab] = useState(0);
  const [assignTarget, setAssignTarget] = useState<Issue | null>(null);
  const [priorityTarget, setPriorityTarget] = useState<Issue | null>(null);
  const [confirmAutoAssign, setConfirmAutoAssign] = useState(false);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (!selectedProjectKey) {
      return;
    }

    const poll = window.setInterval(() => {
      void reloadProjectData(true);
    }, POLL_INTERVAL_MS);

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void reloadProjectData(true);
      }
    };

    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [selectedProjectKey, reloadProjectData]);

  const unassignedCount = data?.stats.unassignedIssues ?? 0;
  const problematicCount = (data?.stats.unassignedIssues ?? 0) + (data?.stats.lowPriorityDueSoonIssues ?? 0);

  const selectedProjectName = useMemo(() => {
    return projects.find((project) => project.key === selectedProjectKey)?.name ?? selectedProjectKey;
  }, [projects, selectedProjectKey]);

  const onFixIssue = (issue: Issue) => {
    if (issue.problems.includes("unassigned")) {
      setAssignTarget(issue);
      return;
    }

    if (issue.problems.includes("lowPriorityDueSoon")) {
      setPriorityTarget(issue);
    }
  };

  const onAssignIssue = async (member: JiraUser) => {
    if (!assignTarget) {
      return;
    }

    await assignIssue(assignTarget.key, member);
    setAssignTarget(null);
  };

  const onUpdatePriority = async (priorityName: "Medium" | "High") => {
    if (!priorityTarget) {
      return;
    }

    await updateIssuePriority(priorityTarget.key, priorityName);
    setPriorityTarget(null);
  };

  const onConfirmAutoAssign = () => {
    setConfirmAutoAssign(false);
    void autoAssignUnassigned();
  };

  return (
    <Box minHeight="100vh" bgcolor="#f7f8fa">
      <AppHeader
        projects={projects}
        selectedProjectKey={selectedProjectKey}
        loadingProjects={loading.projects}
        loadingProjectData={loading.projectData}
        loadingAutoAssign={loading.autoAssign}
        unassignedCount={unassignedCount}
        onProjectChange={(projectKey) => void selectProject(projectKey)}
        onRefresh={() => void reloadProjectData()}
        onAutoAssignClick={() => setConfirmAutoAssign(true)}
      />

      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Stack spacing={3}>
          <ProjectStatsPanel projectName={selectedProjectName} stats={data?.stats} loading={loading.projectData} />

          <Paper variant="outlined">
            <Tabs value={tab} onChange={(_, value: number) => setTab(value)} sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}>
              <Tab label="Issues" />
              <Tab label="Team" icon={<GroupIcon />} iconPosition="start" />
            </Tabs>

            {loading.projectData && <LinearProgress />}

            {tab === 0 && (
              <IssuesTable
                issues={data?.issues}
                loading={loading.projectData}
                actionLoading={actionLoading}
                onFixIssue={onFixIssue}
              />
            )}

            {tab === 1 && <TeamPanel team={data?.team} />}
          </Paper>
        </Stack>
      </Container>

      <AssignIssueDialog
        issue={assignTarget}
        team={data?.team}
        onClose={() => setAssignTarget(null)}
        onAssign={(member) => void onAssignIssue(member)}
      />

      <PriorityDialog
        issue={priorityTarget}
        onClose={() => setPriorityTarget(null)}
        onUpdatePriority={(priorityName) => void onUpdatePriority(priorityName)}
      />

      <AutoAssignDialog
        open={confirmAutoAssign}
        unassignedCount={unassignedCount}
        onClose={() => setConfirmAutoAssign(false)}
        onConfirm={onConfirmAutoAssign}
      />

      <Snackbar open={Boolean(error)} autoHideDuration={6000} onClose={clearError}>
        <Alert severity="error" onClose={clearError}>
          {error}
        </Alert>
      </Snackbar>

      {!loading.projectData && problematicCount === 0 && data && (
        <Box position="fixed" right={24} bottom={24}>
          <Chip color="success" label="No problematic issues found" />
        </Box>
      )}
    </Box>
  );
};
