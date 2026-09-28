export const WORKER_PHOTO_URL_PATTERN =
  /^https:\/\/www\.szakmester\.hu\/php\/worker-photo\.php\?id=([A-Za-z0-9_-]{32})$/;

export function isCanonicalWorkerPhotoUrl(value: unknown): value is string {
  return typeof value === "string" && WORKER_PHOTO_URL_PATTERN.test(value);
}