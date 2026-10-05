import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { logger } from "./logger";

/**
 * One sequential private-video processor alongside the existing API service.
 * A Reserved VM publication is required for continuous, workspace-independent operation.
 * Autoscale can stop an idle service and is not an always-on video processor.
 * Social publishing is not part of this process.
 */
export function startPrivateVideoWorker(): void {
  if (!process.env.FTP_HOST || !process.env.FTP_USER || !process.env.FTP_PASSWORD) {
    logger.info("Private video processor not started: secure transfer configuration missing");
    return;
  }
  let root = process.cwd();
  while (!existsSync(path.join(root, "scripts/master-video-php/worker.cjs"))) {
    const parent = path.dirname(root);
    if (parent === root) {
      logger.warn("Private video processor source unavailable; no jobs marked complete");
      return;
    }
    root = parent;
  }
  let child: ChildProcess | null = null;
  let stopping = false;
  let retry: NodeJS.Timeout | undefined;
  const start = () => {
    if (stopping) return;
    child = spawn(process.execPath, [path.join(root, "scripts/master-video-php/worker.cjs")], {
      cwd: root,
      env: process.env,
      stdio: ["ignore", "inherit", "inherit"],
    });
    child.once("error", () => logger.warn("Private video processor could not start"));
    child.once("exit", () => {
      child = null;
      if (!stopping) {
        logger.warn("Private video processor stopped; retrying in one minute");
        retry = setTimeout(start, 60_000);
        retry.unref();
      }
    });
  };
  const stop = () => {
    stopping = true;
    if (retry) clearTimeout(retry);
    child?.kill("SIGTERM");
  };
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
  process.once("exit", stop);
  start();
}