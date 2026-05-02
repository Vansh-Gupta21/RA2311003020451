export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";
export type LogStack = "backend" | "frontend";

export interface LogPayload {
  stack: LogStack;
  level: LogLevel;
  package: string;
  message: string;
}

const LOG_SERVER_URL = "http://20.244.56.144/test/logs";

export function log(
  stack: LogStack,
  level: LogLevel,
  pkg: string,
  message: string
): void {
  const payload: LogPayload = { stack, level, package: pkg, message };

  fetch(LOG_SERVER_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch((err) => {});
  
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level.toUpperCase()}] [${stack}/${pkg}] ${message}`);
}

export default log;
