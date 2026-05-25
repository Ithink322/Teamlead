import { Box, CircularProgress, Grid, Paper, Stack, Typography } from "@mui/material";
import type { ProjectStats } from "../types";
import { StatCard } from "./StatCard";

type ProjectStatsPanelProps = {
  projectName: string;
  stats?: ProjectStats;
  loading?: boolean;
};

export const ProjectStatsPanel = ({ projectName, stats, loading }: ProjectStatsPanelProps) => (
  <Paper variant="outlined" sx={{ p: 2 }}>
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="overline" color="text.secondary">
            Current project
          </Typography>
          <Typography variant="h5" fontWeight={700}>
            {projectName || "Select a project"}
          </Typography>
        </Box>
        {loading && <CircularProgress size={28} />}
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12} md={3}>
          <StatCard label="Total issues" value={stats?.totalIssues ?? 0} />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard label="Unassigned" value={stats?.unassignedIssues ?? 0} tone="error" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard label="Low priority due soon" value={stats?.lowPriorityDueSoonIssues ?? 0} tone="dueSoon" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard label="Done" value={stats?.doneIssues ?? 0} />
        </Grid>
      </Grid>
    </Stack>
  </Paper>
);
