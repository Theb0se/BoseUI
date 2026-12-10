// Dedicated PostHog log exporter (OpenTelemetry OTLP over HTTP), server-side only.
// Only lines emitted through `postHogLog` are exported; the app's existing logs are untouched.
// The logger comes from this LoggerProvider directly, not the global `logs` API.
import { SeverityNumber, type AnyValueMap } from "@opentelemetry/api-logs";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";

type Level = "info" | "warn" | "error";

const SEVERITY: Record<Level, SeverityNumber> = {
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
};

let provider: LoggerProvider | null | undefined;
let warnedMissingConfig = false;

function getProvider(): LoggerProvider | null {
  if (provider !== undefined) return provider;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!token || !host) {
    if (process.env.NODE_ENV !== "production" && !warnedMissingConfig) {
      warnedMissingConfig = true;
      const missing = !token
        ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
        : "NEXT_PUBLIC_POSTHOG_HOST";
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    provider = null;
    return provider;
  }

  provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "boseui-web" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  });
  return provider;
}

/** Emit one log line to PostHog. Never throws and never waits on delivery. */
export function postHogLog(level: Level, body: string, attributes?: AnyValueMap): void {
  try {
    getProvider()
      ?.getLogger("boseui-web")
      .emit({ body, severityNumber: SEVERITY[level], severityText: level.toUpperCase(), attributes });
  } catch {
    // logging must never break a request
  }
}

/**
 * Flush pending lines with a short bounded wait. Route handlers can be frozen
 * right after responding, so call this at the end of a request (Next.js 14 has no `after()`).
 */
export async function flushPostHogLogs(timeoutMs = 1500): Promise<void> {
  const p = provider;
  if (!p) return;
  try {
    await Promise.race([
      p.forceFlush(),
      new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  } catch {
    // ignore delivery errors
  }
}
