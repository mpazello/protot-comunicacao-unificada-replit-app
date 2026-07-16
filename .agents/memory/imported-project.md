---
name: Imported CCU project
description: How this workspace was populated and how to register a copied-in artifact
---
This workspace was populated by importing the "CCU - Central Comunicação Unificada" project (TCE-PR) from a user-uploaded Replit export (GitHub: EstudioInovacao/protot-comunicacao-unificada-replit-app). The export archive also contained a second, unrelated project ("Asset-Linker") that was NOT imported.

**Lesson:** an artifact copied into `artifacts/<slug>/` with an existing `.replit-artifact/artifact.toml` is not auto-registered. Registering it: copy the toml to a sibling temp file and call `verifyAndReplaceArtifactToml` — a successful replace registers the artifact and creates its managed workflow.

Backend has an optional on-prem adapter activated by `INTERNAL_API_URL` + `ENTITY_CPF` env vars; without them it falls back to the Xano-backed adapter (fine for dev).
