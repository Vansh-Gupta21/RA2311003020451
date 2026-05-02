import React, { useState } from "react";
import {
  AppBar,
  Box,
  Container,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import MenuIcon from "@mui/icons-material/Menu";
import AllNotificationsPage from "./pages/AllNotificationsPage";
import PriorityInboxPage from "./pages/PriorityInboxPage";
import { log } from "./loggingMiddleware";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#6C63FF" },
    secondary: { main: "#FF6584" },
    background: { default: "#0F0E17", paper: "#1A1A2E" },
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', sans-serif",
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 14 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
  },
});

type Page = "all" | "priority";

interface NavItem {
  id: Page;
  label: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: "all", label: "All Notifications", icon: <NotificationsIcon /> },
  { id: "priority", label: "Priority Inbox", icon: <EmojiEventsIcon /> },
];

const DRAWER_WIDTH = 240;

const App: React.FC = () => {
  const [page, setPage] = useState<Page>("all");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: Page) => {
    log("frontend", "info", "App", `Navigation → ${id}`);
    setPage(id);
    setMobileOpen(false);
  };

  const drawerContent = (
    <Box>
      <Toolbar>
        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          <NotificationsIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 800, color: "primary.main" }}>
            NotifyApp
          </Typography>
        </Stack>
      </Toolbar>
      <List>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.id}
            selected={page === item.id}
            onClick={() => handleNav(item.id)}
            sx={{
              borderRadius: 2,
              mx: 1,
              mb: 0.5,
              "&.Mui-selected": {
                bgcolor: "primary.dark",
                color: "white",
                "& .MuiListItemIcon-root": { color: "white" },
              },
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            width: DRAWER_WIDTH,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              borderRight: "1px solid rgba(255,255,255,0.08)",
            },
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": { width: DRAWER_WIDTH },
          }}
        >
          {drawerContent}
        </Drawer>

        <Box component="main" sx={{ flex: 1, display: "flex", flexDirection: "column", width: "100%", overflowX: "hidden" }}>
          <AppBar
            position="static"
            elevation={0}
            sx={{
              background: "linear-gradient(90deg, #6C63FF 0%, #FF6584 100%)",
              display: { sm: "none" },
            }}
          >
            <Toolbar>
              <Tooltip title="Open menu">
                <IconButton
                  color="inherit"
                  edge="start"
                  onClick={() => setMobileOpen(true)}
                >
                  <MenuIcon />
                </IconButton>
              </Tooltip>
              <Typography variant="h6" sx={{ fontWeight: 800, ml: 1 }}>
                NotifyApp
              </Typography>
            </Toolbar>
          </AppBar>

          <Box
            sx={{
              background: "linear-gradient(135deg, #6C63FF22 0%, #FF658422 100%)",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              py: 3,
              px: { xs: 2, sm: 4 },
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 700, color: "primary.main" }}>
              {NAV_ITEMS.find((n) => n.id === page)?.label}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              RA2311003020451 — Notification System
            </Typography>
          </Box>

          <Container maxWidth="lg" sx={{ py: 4, flex: 1 }}>
            {page === "all" && <AllNotificationsPage />}
            {page === "priority" && <PriorityInboxPage />}
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default App;
