---
name: Loopia upload baseline
description: Avoid mistaking an automatically checkpointed local file for the version currently running on Loopia.
---

Before replacing a live Loopia PHP file, compare its contents with the **reviewed pre-change version**, not automatically with the current Git HEAD.

**Why:** Replit checkpoints source changes while an agent is working. HEAD may already include the new feature before it is uploaded, while Loopia still correctly serves the earlier version. A HEAD-versus-live mismatch alone is not evidence of unrelated remote edits. Skipping the comparison altogether, however, could overwrite changes made directly on Loopia.

**How to apply:** Identify the exact pre-change revision of the affected file, verify that the live copy matches it byte-for-byte, and only then do a narrow upload with readback. If the live file differs from that verified baseline, stop and reconcile the difference before publishing. Never upload mutable production data as part of this comparison.