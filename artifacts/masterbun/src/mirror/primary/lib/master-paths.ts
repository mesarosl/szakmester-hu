export const MASTER_BASE_PATH = "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";

export function masterPath(id?: string): string {
  return id ? `${MASTER_BASE_PATH}/${encodeURIComponent(id)}` : MASTER_BASE_PATH;
}

export function currentMasterPath(path: string): string {
  if (typeof path !== "string") return "";
  if (path === "/szakmesterek" || path.startsWith("/szakmesterek/") || path.startsWith("/szakmesterek?")) {
    return MASTER_BASE_PATH + path.slice("/szakmesterek".length);
  }
  return path;
}