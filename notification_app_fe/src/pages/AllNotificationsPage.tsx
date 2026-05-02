import React, { useEffect, useState, useCallback } from "react";
import { Box, Chip, CircularProgress, Stack, Typography, Alert, Fade } from "@mui/material";
import NotificationCard from "../components/NotificationCard";
import { fetchAllNotifications } from "../notificationApi";
import type { AppNotification } from "../notificationApi";
import { log } from "../loggingMiddleware";

const ALL_TYPES = ["All", "Placement", "Result", "Event"];

const AllNotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [filtered, setFiltered]           = useState<AppNotification[]>([]);
  const [loading, setLoading]             = useState(true);
  const [activeFilter, setActiveFilter]   = useState("All");

  const load = useCallback(async () => {
    log("frontend", "info", "AllNotificationsPage", "Loading notifications");
    setLoading(true);
    const data = await fetchAllNotifications();
    setNotifications(data);
    setFiltered(data);
    log("frontend", "info", "AllNotificationsPage", `Loaded ${data.length} notifications`);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleFilter = (type: string) => {
    setActiveFilter(type);
    log("frontend", "debug", "AllNotificationsPage", `Filter → ${type}`);
    setFiltered(type === "All" ? notifications : notifications.filter((n) => n.type === type));
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>All Notifications</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {filtered.length} notification{filtered.length !== 1 ? "s" : ""} shown
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: "wrap" }}>
        {ALL_TYPES.map((t) => (
          <Chip
            key={t} label={t} clickable
            color={activeFilter === t ? "primary" : "default"}
            variant={activeFilter === t ? "filled" : "outlined"}
            onClick={() => handleFilter(t)}
            sx={{ fontWeight: 600 }}
          />
        ))}
      </Stack>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
          <CircularProgress size={48} />
        </Box>
      )}

      {!loading && filtered.length === 0 && (
        <Alert severity="info">No notifications for this filter.</Alert>
      )}

      <Stack spacing={2}>
        {filtered.map((n, i) => (
          <Fade key={n.id} in timeout={300 + i * 60}>
            <div><NotificationCard notification={n} /></div>
          </Fade>
        ))}
      </Stack>
    </Box>
  );
};

export default AllNotificationsPage;
