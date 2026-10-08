import app from "./app";
import { logger } from "./lib/logger";
import { startPrivateVideoWorker } from "./lib/private-video-worker";
import { pool } from "@workspace/db";

// Idle-client errors must not become unhandled EventEmitter crashes.
pool.on("error", () => logger.error("An idle database client failed; the pool will replace it."));

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const server = app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
  startPrivateVideoWorker();
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  const deadline = setTimeout(() => process.exit(1), 8000);
  deadline.unref();
  server.close(() => {
    void pool.end().then(() => { clearTimeout(deadline); process.exit(0); })
      .catch(() => process.exit(1));
  });
}
process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
