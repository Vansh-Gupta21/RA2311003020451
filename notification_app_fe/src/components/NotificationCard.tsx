import React from "react";
import { Box, Card, CardContent, Chip, Stack, Tooltip, Typography } from "@mui/material";
import WorkIcon from "@mui/icons-material/Work";
import SchoolIcon from "@mui/icons-material/School";
import EventIcon from "@mui/icons-material/Event";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import type { AppNotification } from "../notificationApi";

interface Props {
  notification: AppNotification;
  rank?: number;
  score?: number;
}

type ChipColor = "success" | "warning" | "info" | "default";

const TYPE_META: Record<string, { color: ChipColor; icon: React.ReactElement }> = {
  Placement: { color: "success", icon: <WorkIcon fontSize="small" /> },
  Result:    { color: "warning", icon: <SchoolIcon fontSize="small" /> },
  Event:     { color: "info",    icon: <EventIcon fontSize="small" /> },
};

const NotificationCard: React.FC<Props> = ({ notification, rank, score }) => {
  const meta = TYPE_META[notification.type] ?? {
    color: "default" as ChipColor,
    icon: <NotificationsIcon fontSize="small" />,
  };

  const timeAgo = (iso: string): string => {
    const diff = Date.now() - new Date(iso).getTime();
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    if (h > 48) return `${Math.floor(h / 24)}d ago`;
    if (h > 0) return `${h}h ago`;
    return `${m}m ago`;
  };

  return (
    <Card
      elevation={2}
      sx={{
        borderLeft: 4,
        borderColor: `${meta.color}.main`,
        transition: "box-shadow 0.2s, transform 0.2s",
        "&:hover": { boxShadow: 8, transform: "translateY(-2px)" },
      }}
    >
      <CardContent>
        <Stack direction="row" sx={{ alignItems: "flex-start", gap: 2 }}>
          {rank !== undefined && (
            <Tooltip title={`Priority rank #${rank}`}>
              <Box sx={{
                minWidth: 36, height: 36, borderRadius: "50%",
                bgcolor: "secondary.main", color: "white",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: 14, flexShrink: 0,
              }}>
                #{rank}
              </Box>
            </Tooltip>
          )}
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" sx={{ alignItems: "center", gap: 1, mb: 0.5, flexWrap: "wrap" }}>
              <Chip icon={meta.icon} label={notification.type} color={meta.color} size="small" sx={{ fontWeight: 700 }} />
              <Typography variant="caption" color="text.secondary">{timeAgo(notification.createdAt)}</Typography>
              {!notification.read && <Chip label="NEW" size="small" color="error" sx={{ fontWeight: 700 }} />}
              {score !== undefined && (
                <Tooltip title="Priority score">
                  <Chip icon={<StarIcon fontSize="small" />} label={score.toFixed(1)} size="small" variant="outlined" color="secondary" />
                </Tooltip>
              )}
            </Stack>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>{notification.message}</Typography>
            <Typography variant="caption" color="text.disabled">ID: {notification.id}</Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default NotificationCard;
