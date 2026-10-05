import { resolve } from "node:path";

// The package workflow and upload routes use the API package's working directory.
export const PALACSINTA_UPLOADS_DIR = resolve(process.cwd(), "uploads/palacsinta");