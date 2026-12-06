# New Material Integration — 13 November 2026

The supplied ZIP contained 13 source files: 12 PDFs and one Markdown clipping. The material has been organized into clean subject notes rather than copied as conversation transcripts.

## Data Modeling and Warehousing

- [[grain-of-a-fact-table]]
- [[types-of-fact-tables]]
- [[accumulated-snapshot-fact-table]]
- [[data-modeling-practice-and-engagement-terms]]
- [[applied-data-modeling-case-studies]]

The modeling notes explain the original concepts in a consistent teaching structure: business meaning, grain, examples, tables, SQL where useful, diagrams, trade-offs, and edge cases. The long modeling conversation's useful exercises and design decisions are represented as telecom, food-delivery, and fintech case studies. User prompts, repeated “You said / ChatGPT said” wrappers, and unrelated chat exchanges are not included as study content.

## Generative AI

- [[word-embedding-intuition]]
- [[cbow-intuition-for-embeddings]]
- [[query-key-value-vectors-explained]]
- [[multi-head-attention-explained]]
- [[transformer-layers-and-attention-heads]]
- [[embeddings-inside-multi-head-attention]]

The notes form a learning sequence from token IDs and embeddings through CBOW, Q/K/V, multi-head attention, and Transformer depth. They preserve the detailed intuition and examples while correcting oversimplifications (for example, heads are learned projections, not necessarily fixed slices or manually assigned experts).

## Other supplied topics

- [[sql-problem-solving-patterns]]
- [[inner-joins-in-streaming-systems]]
- [[stream-processing-windowing-strategies]]
- [[event-time-vs-processing-time-windowing]]

## Original sources

All 13 original source files are retained under:

`Attachments/User Supplied Additions - Original Sources/`

Use those PDFs when you need to compare a rewritten explanation with the original page layout or source wording.


## Source-to-note coverage

| Supplied source | Where its concepts are organized |
|---|---|
| Accumulated Snapshot Fact Table.pdf | [[accumulated-snapshot-fact-table]] |
| Engagement and Modeling Terms.pdf | [[data-modeling-practice-and-engagement-terms]], [[applied-data-modeling-case-studies]] |
| Grain of Fact Table.md | [[grain-of-a-fact-table]], [[applied-data-modeling-case-studies]] |
| Word Embedding Intuition.pdf | [[word-embedding-intuition]] |
| CBOW Intuition for Embeddings.pdf | [[cbow-intuition-for-embeddings]] |
| QKV Vectors Explained.pdf | [[query-key-value-vectors-explained]] |
| Multi-Head Attention Explained.pdf | [[multi-head-attention-explained]] |
| Layers and Heads Explained.pdf | [[transformer-layers-and-attention-heads]] |
| Embedding in Multi-Head Attention.pdf | [[embeddings-inside-multi-head-attention]] |
| SQL Problem Patterns.pdf | [[sql-problem-solving-patterns]] |
| Inner Joins Explanation.pdf | [[inner-joins-in-streaming-systems]] |
| Windowing Strategies Explained.pdf | [[stream-processing-windowing-strategies]] |
| Windowing by Time.pdf | [[event-time-vs-processing-time-windowing]] |

## Editorial and structural checks

- Rewritten study notes do not contain conversational speaker labels or user-question transcripts.
- Examples and technical explanations are organized under descriptive headings.
- Tables use Markdown table syntax rather than whitespace alignment.
- Code samples are fenced and language-labelled where applicable.
- Mermaid diagrams are included as editable Mermaid source for Obsidian rendering.
- Wiki links in the new Data Modeling and Generative AI notes resolve to note filenames in the vault.
- Original source files remain available in the attachment folder for reference.
