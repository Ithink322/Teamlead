import {
  AppBar,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Toolbar,
  Typography
} from "@mui/material";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import RefreshIcon from "@mui/icons-material/Refresh";
import type { Project } from "../types";

type AppHeaderProps = {
  projects: Project[];
  selectedProjectKey: string;
  loadingProjects?: boolean;
  loadingProjectData?: boolean;
  loadingAutoAssign?: boolean;
  unassignedCount: number;
  onProjectChange: (projectKey: string) => void;
  onRefresh: () => void;
  onAutoAssignClick: () => void;
};

export const AppHeader = ({
  projects,
  selectedProjectKey,
  loadingProjects,
  loadingProjectData,
  loadingAutoAssign,
  unassignedCount,
  onProjectChange,
  onRefresh,
  onAutoAssignClick
}: AppHeaderProps) => (
  <AppBar position="static" color="default" elevation={0}>
    <Toolbar sx={{ gap: 2, justifyContent: "space-between" }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <AutoFixHighIcon color="primary" />
        <Typography variant="h6" fontWeight={700}>
          Jira Project Assistant
        </Typography>
      </Stack>

      <Stack direction="row" spacing={2} alignItems="center">
        <FormControl size="small" sx={{ minWidth: 260 }}>
          <InputLabel id="project-select-label">Project</InputLabel>
          <Select
            labelId="project-select-label"
            value={selectedProjectKey}
            label="Project"
            disabled={loadingProjects}
            onChange={(event) => onProjectChange(event.target.value)}
          >
            {projects.map((project) => (
              <MenuItem key={project.id} value={project.key}>
                {project.name} ({project.key})
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          disabled={!selectedProjectKey || loadingProjectData}
          onClick={onRefresh}
        >
          Refresh
        </Button>
        <Button variant="contained" disabled={!unassignedCount || loadingAutoAssign} onClick={onAutoAssignClick}>
          {loadingAutoAssign ? "Assigning..." : "Auto-assign unassigned"}
        </Button>
      </Stack>
    </Toolbar>
  </AppBar>
);
