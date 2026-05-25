import { Avatar, Box, Card, CardContent, Chip, Grid, LinearProgress, Stack, Typography } from "@mui/material";
import type { TeamMember } from "../types";

type TeamPanelProps = {
  team?: TeamMember[];
};

export const TeamPanel = ({ team = [] }: TeamPanelProps) => (
  <Box p={2}>
    <Grid container spacing={2}>
      {team.map((member) => (
        <Grid item xs={12} md={6} lg={4} key={member.accountId}>
          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar src={member.avatarUrl}>{member.displayName.charAt(0)}</Avatar>
                <Box flex={1}>
                  <Typography fontWeight={700}>{member.displayName}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    {member.assignedIssues} assigned issues
                  </Typography>
                </Box>
                <Chip color={member.active ? "success" : "default"} label={member.active ? "Active" : "Inactive"} />
              </Stack>
              <Box mt={2}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Activity
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    {member.activityScore}%
                  </Typography>
                </Stack>
                <LinearProgress variant="determinate" value={member.activityScore} sx={{ mt: 1, height: 8, borderRadius: 8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  </Box>
);
