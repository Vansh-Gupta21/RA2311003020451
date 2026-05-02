import axios from "axios";
import { log } from "./loggingMiddleware";

export type AppNotification = {
  id: string;
  type: "Placement" | "Result" | "Event" | string;
  message: string;
  createdAt: string;
  read: boolean;
};

export type ScoredNotification = AppNotification & { score: number };

const BASE_URL = "http://20.244.56.144/test";

const TYPE_WEIGHTS: Record<string, number> = {
  Placement: 10,
  Result: 6,
  Event: 3,
};
const RECENCY_MAX = 5;
const DECAY_LAMBDA = 0.05;

const DUMMY_NOTIFICATIONS: AppNotification[] = [
  { id: "1", type: "Placement", message: "Amazon is visiting campus for SDE roles. Apply before 10th May.", createdAt: new Date().toISOString(), read: false },
  { id: "2", type: "Result", message: "Your Semester 5 examination results have been declared.", createdAt: new Date(Date.now() - 48 * 3600000).toISOString(), read: false },
  { id: "3", type: "Event", message: "Tech Fest 2026 opening ceremony starts in 2 hours.", createdAt: new Date(Date.now() - 2 * 3600000).toISOString(), read: true },
  { id: "4", type: "Placement", message: "TCS Ninja interview schedule has been updated.", createdAt: new Date(Date.now() - 72 * 3600000).toISOString(), read: false },
  { id: "5", type: "Event", message: "Hackathon team registration deadline extended to May 15.", createdAt: new Date(Date.now() - 24 * 3600000).toISOString(), read: true },
  { id: "6", type: "Result", message: "Re-evaluation results are out for CS301.", createdAt: new Date(Date.now() - 120 * 3600000).toISOString(), read: true },
  { id: "7", type: "Placement", message: "Infosys Power Programmer test link shared. Check email.", createdAt: new Date(Date.now() - 1 * 3600000).toISOString(), read: false },
  { id: "8", type: "Event", message: "Guest lecture by Google engineer on System Design — Hall 3.", createdAt: new Date(Date.now() - 6 * 3600000).toISOString(), read: false },
];

function recencyScore(createdAt: string): number {
  const now = Date.now();
  const created = new Date(createdAt).getTime();
  const hoursAgo = (now - created) / (1000 * 60 * 60);
  return RECENCY_MAX * Math.exp(-DECAY_LAMBDA * hoursAgo);
}

export function scoreNotification(n: AppNotification): ScoredNotification {
  const typeWeight = TYPE_WEIGHTS[n.type] ?? 1;
  return { ...n, score: typeWeight + recencyScore(n.createdAt) };
}

export async function fetchAllNotifications(): Promise<AppNotification[]> {
  log("frontend", "info", "notification-api", "Fetching all notifications…");
  try {
    const res = await axios.get<{ notifications: AppNotification[] }>(
      `${BASE_URL}/notifications`,
      { timeout: 3000 }
    );
    const data = res.data?.notifications ?? [];
    log("frontend", "info", "notification-api", `Received ${data.length} notifications`);
    return data.length > 0 ? data : DUMMY_NOTIFICATIONS;
  } catch {
    log("frontend", "warn", "notification-api", "Fetch failed — using fallback data.");
    return DUMMY_NOTIFICATIONS;
  }
}

export function getTopN(notifications: AppNotification[], topN: number): ScoredNotification[] {
  return notifications.map(scoreNotification).sort((a, b) => b.score - a.score).slice(0, topN);
}
