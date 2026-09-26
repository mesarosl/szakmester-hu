---
name: Asset card metadata validation
description: Why presenting an unrelated document can fail after the asset registry parses
---

Asset presentation validates the entire existing asset registry, not only the new document. A syntactically valid registry can still fail schema validation because of older incomplete entries.

**Why:** A category-icon proposal could not be registered as a document card even after the registry's malformed TOML lines were fixed; the next failure was schema validation of pre-existing metadata.

**How to apply:** If a card fails for unrelated metadata, do not repeatedly retry or rewrite the whole registry during feature work. Keep the deliverable accessible in the workspace and treat registry cleanup as separate work when asset presentation is required.