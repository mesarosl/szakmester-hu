---
name: Workflow port monitoring requires .replit [[ports]] mapping
description: Workflows only succeed if their localPort is listed in .replit [[ports]]. Ports added by createArtifact may be missing.
---

## Rule

A workflow's `waitForPort` (or artifact service `localPort`) MUST have a matching `[[ports]]` entry in `.replit`, or the workflow monitor cannot detect it and the workflow will always fail with "DIDNT_OPEN_A_PORT" — even if the server IS running.

**Why:** `.replit [[ports]]` controls which internal ports the Replit host exposes and monitors. The workflow monitoring system checks only those mapped ports.

**How to apply:**
- When a new artifact is created and its workflow keeps failing despite the server running (confirm via `curl localhost:<port>`), check if its localPort appears in `.replit [[ports]]`.
- If missing, repurpose an existing mapped port that is currently not in use (e.g. mockup-sandbox at 8081, admin-panel at 20130) for the new artifact by updating `artifact.toml` via `verifyAndReplaceArtifactToml`.
- The `.replit` file cannot be edited directly — the only workaround is to use a port already listed in `[[ports]]`.
- Existing mapped ports for this project: 8080→80 (api-server), 8081→8081 (mockup-sandbox), 20130→3001 (admin-panel/fagyi-admin), 23628→3000 (fagyi).
