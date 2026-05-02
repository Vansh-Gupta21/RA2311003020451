import axios from "axios";
import { log } from "./index";

declare const process: {
  argv: string[];
  exit(code?: number): never;
};

export interface Notification {
  id: string;
  type: "Placement" | "Result" | "Event" | string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface ScoredNotification extends Notification {
  score: number;
}

const BASE_URL = "http://20.244.56.144/test";

const TYPE_WEIGHTS: Record<string, number> = {
  Placement: 10,
  Result: 6,
  Event: 3,
};
const DEFAULT_WEIGHT = 1;

const RECENCY_MAX = 5;
const DECAY_LAMBDA = 0.05;

function recencyScore(createdAt: string): number {
  const now = Date.now();
  const created = new Date(createdAt).getTime();
  const hoursAgo = (now - created) / (1000 * 60 * 60);
  return RECENCY_MAX * Math.exp(-DECAY_LAMBDA * hoursAgo);
}

function scoreNotification(n: Notification): ScoredNotification {
  const typeWeight = TYPE_WEIGHTS[n.type] ?? DEFAULT_WEIGHT;
  const rScore = recencyScore(n.createdAt);
  const score = typeWeight + rScore;
  return { ...n, score };
}

async function fetchNotifications(): Promise<Notification[]> {
  await log("backend", "info", "priority-inbox", "Fetching notifications from server…");

  try {
    const response = await axios.get<{ notifications: Notification[] }>(
      `${BASE_URL}/notifications`,
      { timeout: 8000 }
    );

    const notifications = response.data?.notifications ?? [];
    await log(
      "backend",
      "info",
      "priority-inbox",
      `Fetched ${notifications.length} notification(s) successfully`
    );
    return notifications;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    await log("backend", "error", "priority-inbox", `Failed to fetch notifications: ${msg}`);
    throw err;
  }
}

function getTopNPriority(
  notifications: Notification[],
  topN: number = 5
): ScoredNotification[] {
  log(
    "backend",
    "debug",
    "priority-inbox",
    `Scoring ${notifications.length} notifications, returning top ${topN}`
  );

  const scored = notifications.map(scoreNotification);
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, topN);

  log(
    "backend",
    "info",
    "priority-inbox",
    `Top ${top.length} notifications selected (highest score: ${top[0]?.score?.toFixed(2) ?? "N/A"})`
  );

  return top;
}

async function main(): Promise<void> {
  await log("backend", "info", "priority-inbox", "=== Stage 1: Priority Inbox Algorithm started ===");

  const topN = parseInt(process.argv[2] ?? "5", 10);

  try {
    const notifications = await fetchNotifications();

    if (notifications.length === 0) {
      await log("backend", "warn", "priority-inbox", "No notifications received from server.");
      console.log("⚠  No notifications found.");
      return;
    }

    const top = getTopNPriority(notifications, topN);

    console.log(`\n${"═".repeat(60)}`);
    console.log(`  🏆  TOP ${topN} PRIORITY NOTIFICATIONS`);
    console.log(`${"═".repeat(60)}\n`);

    top.forEach((n, i) => {
      console.log(`#${i + 1}  [${n.type.toUpperCase()}]  Score: ${n.score.toFixed(2)}`);
      console.log(`     ID      : ${n.id}`);
      console.log(`     Message : ${n.message}`);
      console.log(`     Created : ${new Date(n.createdAt).toLocaleString()}`);
      console.log(`     Read    : ${n.read ? "✅" : "❌"}`);
      console.log();
    });

    await log(
      "backend",
      "info",
      "priority-inbox",
      "=== Stage 1 completed successfully ==="
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    await log("backend", "fatal", "priority-inbox", `Unhandled error in main: ${msg}`);
    process.exit(1);
  }
}

main();
