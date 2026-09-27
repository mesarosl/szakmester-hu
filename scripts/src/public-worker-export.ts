/**
 * Workers are served through the opt-in, approved PHP search projection.
 * Never put legacy DB rows or the private Loopia approval export in public JSON.
 */
export function buildPublicWorkerExport(
  _legacyDatabaseWorkers: readonly unknown[],
  _approvedLoopiaWorkers: readonly unknown[],
): [] {
  return [];
}