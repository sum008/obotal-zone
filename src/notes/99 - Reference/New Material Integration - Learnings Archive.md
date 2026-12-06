---
type: integration-log
date: 2026-11-13
tags:
  - vault-maintenance
  - source-integration
---

# New Material Integration — Learnings Archive

## What was supplied

`Learnings.zip` contained Data Modeling, GenAI, and Game Development material, including Markdown notes, a 61-page Data Modeling guide, Thomas Jakobsen's 19-page *Advanced Character Physics* paper, two standalone Q/K/V HTML demonstrations, and a nested ZIP containing four additional HTML demonstrations.

## How it was integrated

### Data Modeling

- Added [[relational-data-modeling-foundations]] as a curated study roadmap for the complete guide.
- Linked it from [[Data Modeling and Warehousing]].
- Preserved the full PDF and original grain discussion under the original-source attachments.
- Did not create a duplicate grain note because the vault already contains a curated [[grain-of-a-fact-table]] note.

### Generative AI

- Added [[how-training-loss-shapes-embeddings]].
- Added [[how-transformers-learn-context]].
- Added [[how-qkv-weights-are-trained]].
- Added [[efficient-workflows-for-llm-tools]] with caveats for provider-specific usage-limit claims.
- Linked all three from [[Generative AI]].
- Preserved the original Markdown discussions, standalone HTML demonstrations, and nested HTML archive under the original-source attachments.
- Kept the existing curated word embedding, CBOW, QKV, multi-head attention, and Transformer notes rather than replacing them with raw conversation exports.

### Game Development and Physics

- Added the new subject area [[Game Development and Physics]].
- Added [[jakobsen-advanced-character-physics]] as a curated study note.
- Preserved the original paper as `advanced_character_physics.pdf`.

## Preservation policy

- The supplied `.obsidian` settings and workspace files were not imported, so they cannot overwrite the current vault's settings.
- macOS metadata (`__MACOSX`, `.DS_Store`) was excluded.
- Source PDFs, Markdown, HTML, and the nested ZIP were retained under `Attachments/User Supplied Additions - Original Sources/Learnings/`.
- Curated notes use stable wikilinks and fenced code/math formatting.

## Validation

A structural Markdown audit was run after integration for balanced code fences, balanced display-math delimiters, tab-based layout, and obvious raw conversation markers in authored notes. This does not replace a final visual review in the Obsidian application.
