---
name: Loopia FTP configuration inventory
description: How to check whether Loopia upload access exists without exposing credentials
---

Do not conclude that Loopia FTP access is unavailable solely because the Replit Secrets inventory shows no FTP keys. Check the existence of shared environment variables as well, without displaying their values or recording them in memory.

**Why:** A secret-only check incorrectly blocked a Fachmeister live update even though the deployment process could use existing environment variables.

**How to apply:** Before requesting credentials for a Loopia deployment, use the environment-secrets skill to inspect the presence of both secrets and ordinary environment variable names. If access exists, assess the upload scope before deploying so PHP, admin, and mutable production files are not unintentionally overwritten.