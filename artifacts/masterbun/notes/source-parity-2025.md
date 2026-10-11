# Masterbun.ro source-parity record

- The Romanian mirror already uses source-derived original Home, header, navigation and footer components with Romanian routes and its own country configuration.
- `mirror/primary/MirrorLiveEffects.tsx` loads `public/js/primary-unified-map-search.js`; its source hash is recorded in `review/live-presentation-source.json` and matches the shared map-finder bundle used by the other country artifacts. The Romanian map config remains country-specific and prelaunch-paused.
- No Romanian geography, user records, local operator contacts or legal claims were altered or replaced in this task. Existing country-specific native route adapters remain intact.
- Remaining: map controls are presentation/source integration only; further API-backed feature parity must preserve Romanian field and endpoint contracts. No scripts, release tooling or live publication changed.
