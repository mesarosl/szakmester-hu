---
name: Loopia upload baseline
description: Compare live PHP and frontend assets to the reviewed release baseline rather than assuming the current workspace is live.
---

Before replacing a live Loopia PHP file, compare its contents with the **reviewed pre-change version**, not automatically with the current Git HEAD.

**Why:** Replit checkpoints source changes while an agent is working. HEAD may already include the new feature before it is uploaded, while Loopia still correctly serves the earlier version. A HEAD-versus-live mismatch alone is not evidence of unrelated remote edits. Skipping the comparison altogether, however, could overwrite changes made directly on Loopia.

**How to apply:** Identify the exact pre-change revision of the affected file, verify that the live copy matches it byte-for-byte, and only then do a narrow upload with readback. If the live file differs from that verified baseline, stop and reconcile the difference before publishing. Never upload mutable production data as part of this comparison.

For frontend releases, a current workspace build is not necessarily a safe baseline for Loopia. Reproduce the live JS/CSS byte-for-byte from its original source plus any approved live-only edits before adding the requested change; keep unrelated workspace work out of the release.

**Why:** The live site can contain a small targeted change to a generated bundle while the workspace has many newer, unpublished changes. Uploading the whole workspace build would silently publish those changes or undo the live-only edit.

**How to apply:** Verify the reproduced bundle's bytes against the remote bundle, then build only the new feature on that source. Upload its new versioned assets first, update only the asset references in the existing live HTML, and read back every replaced file. Preserve live-only PHP edits and protected admin data separately.