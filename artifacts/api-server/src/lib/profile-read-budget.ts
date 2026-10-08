/** Bound profile IO and collapse concurrent identical reads, without caching stale authorizations. */
const flights = new Map<string, Promise<unknown>>();
let waiters = 0;
let unavailableUntil = 0;

export class ProfileReadBusy extends Error {
  constructor() { super("Profile service is temporarily busy"); }
}

export async function profileRead<T>(key: string, build: () => Promise<T>): Promise<T> {
  if (waiters >= 128 || Date.now() < unavailableUntil) throw new ProfileReadBusy();
  let flight = flights.get(key) as Promise<T> | undefined;
  if (!flight) {
    if (flights.size >= 4) throw new ProfileReadBusy();
    flight = Promise.resolve().then(build);
    flights.set(key, flight);
    const owned = flight;
    void flight.then(
      () => { if (flights.get(key) === owned) flights.delete(key); },
      () => {
        if (flights.get(key) === owned) flights.delete(key);
        unavailableUntil = Date.now() + 1000;
      },
    );
  }
  waiters++;
  try { return await flight; }
  finally { waiters--; }
}

export function profileBusyResponse(res: { status: (code: number) => unknown; setHeader: (name: string, value: string) => unknown; json: (body: unknown) => unknown }) {
  res.setHeader("Retry-After", "2");
  res.setHeader("Cache-Control", "no-store");
  res.status(429);
  return res.json({ error: "A rendszer jelenleg foglalt. Kérjük, próbálja újra rövidesen.", code: "SYSTEM_BUSY" });
}
