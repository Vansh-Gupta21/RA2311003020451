import React, { useCallback, useEffect, useState } from "react";
import { Alert, Box, CircularProgress, Fade, Slider, Stack, Typography } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import NotificationCard from "../components/NotificationCard";
import { fetchAllNotifications, getTopN } from "../notificationApi";
import type { AppNotification, ScoredNotification } from "../notificationApi";
import { log } from "../loggingMiddleware";

const PriorityInboxPage: React.FC = () => {
  const [all, setAll]     = useState<AppNotification[]>([]);
  const [top, setTop]     = useState<ScoredNotification[]>([]);
  const [topN, setTopN]   = useState(5);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    log("frontend", "info", "PriorityInboxPage", "Loading priority inbox");
    setLoading(true);
    const data = await fetchAllNotifications();
    setAll(data);
    setTop(getTopN(data, 5));
    log("frontend", "info", "PriorityInboxPage", `Ready — top 5 selected`);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSlider = (_: Event, value: number | number[]) => {
    const n = value as number;
    setTopN(n);
    setTop(getTopN(all, n));
    log("frontend", "debug", "PriorityInboxPage", `topN → ${n}`);
  };

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1, mb: 1 }}>
        <EmojiEventsIcon color="warning" sx={{ fontSize: 32 }} />
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Priority Inbox</Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Ranked by type weight (Placement &gt; Result &gt; Event) + recency decay.
      </Typography>

      <Box sx={{ mb: 4, maxWidth: 400 }}>
        <Typography gutterBottom sx={{ fontWeight: 600 }}>
          Show top <b>{topN}</b> notifications
        </Typography>
        <Slider
          value={topN}
          min={1}
          max={Math.max(20, all.length)}
          step={1}
          onChange={handleSlider}
          valueLabelDisplay="auto"
          color="secondary"
        />
      </Box>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
          <CircularProgress size={48} color="secondary" />
        </Box>
      )}

      {!loading && top.length === 0 && <Alert severity="info">No notifications found.</Alert>}

      <Stack spacing={2}>
        {top.map((n, i) => (
          <Fade key={n.id} in timeout={300 + i * 60}>
            <div><NotificationCard notification={n} rank={i + 1} score={n.score} /></div>
          </Fade>
        ))}
      </Stack>
    </Box>
  );
};

export default PriorityInboxPage;
