import {
  Button,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import type { Issue } from "../types";
import { getIssueRowSx, getProblemChipSx, problemLabel } from "./issueStyles";

type IssuesTableProps = {
  issues?: Issue[];
  loading?: boolean;
  actionLoading: Record<string, boolean>;
  onFixIssue: (issue: Issue) => void;
};

export const IssuesTable = ({ issues = [], loading, actionLoading, onFixIssue }: IssuesTableProps) => (
  <TableContainer>
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Key</TableCell>
          <TableCell>Summary</TableCell>
          <TableCell>Status</TableCell>
          <TableCell>Assignee</TableCell>
          <TableCell>Priority</TableCell>
          <TableCell align="right">Actions</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {issues.map((issue) => (
          <TableRow key={issue.id} sx={getIssueRowSx(issue)}>
            <TableCell>
              <Typography fontWeight={700}>{issue.key}</Typography>
            </TableCell>
            <TableCell>
              <Stack spacing={1}>
                <Typography>{issue.summary}</Typography>
                {issue.problems.length > 0 && (
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {issue.problems.map((problem) => (
                      <Chip
                        key={problem}
                        size="small"
                        icon={<WarningAmberIcon />}
                        label={problemLabel[problem]}
                        variant="outlined"
                        sx={getProblemChipSx(problem)}
                      />
                    ))}
                  </Stack>
                )}
              </Stack>
            </TableCell>
            <TableCell>{issue.status}</TableCell>
            <TableCell>{issue.assignee?.displayName ?? "Unassigned"}</TableCell>
            <TableCell>{issue.priority?.name ?? "None"}</TableCell>
            <TableCell align="right">
              {issue.problems.length > 0 && (
                <Button
                  size="small"
                  variant="contained"
                  disabled={Boolean(actionLoading[`assign-${issue.key}`] || actionLoading[`priority-${issue.key}`])}
                  onClick={() => onFixIssue(issue)}
                >
                  Fix
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}

        {!loading && issues.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} align="center">
              No issues found for this project.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  </TableContainer>
);
