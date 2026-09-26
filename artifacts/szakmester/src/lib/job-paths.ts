export const JOB_BASE_PATH = "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";

export function jobPath(id?: string | number): string {
  return id === undefined ? JOB_BASE_PATH : `${JOB_BASE_PATH}/${encodeURIComponent(id)}`;
}

export function currentJobPath(path: string): string {
  if (typeof path !== "string") return "";
  if (path === "/munkaborze" || path.startsWith("/munkaborze/") || path.startsWith("/munkaborze?")) {
    return JOB_BASE_PATH + path.slice("/munkaborze".length);
  }
  return path;
}