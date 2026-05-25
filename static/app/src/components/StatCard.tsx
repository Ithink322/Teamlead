import { Card, CardContent, Typography } from "@mui/material";
import { colors } from "./issueStyles";

type StatCardProps = {
  label: string;
  value: number;
  tone?: "error" | "dueSoon";
};

export const StatCard = ({ label, value, tone }: StatCardProps) => (
  <Card variant="outlined">
    <CardContent>
      <Typography color="text.secondary" variant="body2">
        {label}
      </Typography>
      <Typography
        sx={{
          color: tone === "dueSoon" ? colors.yellowText : tone === "error" ? colors.redText : undefined
        }}
        variant="h4"
        fontWeight={700}
      >
        {value}
      </Typography>
    </CardContent>
  </Card>
);
