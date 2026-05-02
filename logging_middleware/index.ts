/// <reference lib="dom" />
import axios from "axios";

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

export type LogStack = "backend" | "frontend";

export interface LogPayload {
  stack: LogStack;
  level: LogLevel;
  package: string;
  message: string;
}

const LOG_SERVER_URL = "http://20.244.56.144/test/logs";

export async function log(
  stack: LogStack,
  level: LogLevel,
  pkg: string,
  message: string
): Promise<void> {
  const payload: LogPayload = {
    stack,
    level,
    package: pkg,
    message,
  };

  try {
    const response = await axios.post(LOG_SERVER_URL, payload, {
      headers: { "Content-Type": "application/json" },
      timeout: 5000,
    });

    const ts = new Date().toISOString();
    console.log(
      `[${ts}] [${level.toUpperCase()}] [${stack}/${pkg}] ${message}`,
      `→ server responded ${response.status}`
    );
  } catch (err: unknown) {
    const ts = new Date().toISOString();
    const message_ =
      err instanceof Error ? err.message : "Unknown logging error";
    console.error(
      `[${ts}] [LOGGING-MIDDLEWARE] Failed to post log to server: ${message_}`
    );
  }
}

export default log;
