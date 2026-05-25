import {
  Avatar,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Typography
} from "@mui/material";
import type { Issue, JiraUser, TeamMember } from "../types";

type AssignIssueDialogProps = {
  issue: Issue | null;
  team?: TeamMember[];
  onClose: () => void;
  onAssign: (member: JiraUser) => void;
};

export const AssignIssueDialog = ({ issue, team = [], onClose, onAssign }: AssignIssueDialogProps) => (
  <Dialog open={Boolean(issue)} onClose={onClose} fullWidth maxWidth="sm">
    <DialogTitle>Assign {issue?.key}</DialogTitle>
    <DialogContent dividers>
      <List>
        {team.map((member) => (
          <ListItem key={member.accountId} disablePadding>
            <ListItemButton onClick={() => onAssign(member)}>
              <ListItemAvatar>
                <Avatar src={member.avatarUrl}>{member.displayName.charAt(0)}</Avatar>
              </ListItemAvatar>
              <ListItemText primary={member.displayName} secondary={`${member.assignedIssues} assigned issues`} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
    </DialogActions>
  </Dialog>
);

type PriorityDialogProps = {
  issue: Issue | null;
  onClose: () => void;
  onUpdatePriority: (priorityName: "Medium" | "High") => void;
};

export const PriorityDialog = ({ issue, onClose, onUpdatePriority }: PriorityDialogProps) => (
  <Dialog open={Boolean(issue)} onClose={onClose}>
    <DialogTitle>Raise priority for {issue?.key}</DialogTitle>
    <DialogContent>
      <Typography>This issue has a low priority and a close due date. Choose the new priority level.</Typography>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button onClick={() => onUpdatePriority("Medium")}>Medium</Button>
      <Button variant="contained" onClick={() => onUpdatePriority("High")}>
        High
      </Button>
    </DialogActions>
  </Dialog>
);

type AutoAssignDialogProps = {
  open: boolean;
  unassignedCount: number;
  onClose: () => void;
  onConfirm: () => void;
};

export const AutoAssignDialog = ({ open, unassignedCount, onClose, onConfirm }: AutoAssignDialogProps) => (
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>Auto-assign unassigned issues?</DialogTitle>
    <DialogContent>
      <Typography>
        {unassignedCount} unassigned issue(s) will be assigned to random active members of the selected project.
      </Typography>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button variant="contained" onClick={onConfirm}>
        Confirm
      </Button>
    </DialogActions>
  </Dialog>
);
