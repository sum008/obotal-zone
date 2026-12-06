# Study Library README

This is a standalone Obsidian vault for the Data Engineering explanations.

## Open the vault

1. Extract the ZIP.
2. In Obsidian, choose **Open folder as vault**.
3. Select the extracted `Obsidian_Data_Engineering_Vault` folder.
4. Open `Data Engineering/00 - Home/Data Engineering Home`.

## Formatting improvements

All 90 topic notes were rebuilt from the original exported Markdown and checked. Tab-separated comparison tables are now native Markdown tables; ASCII/query-result tables are fenced as preformatted text so their columns stay aligned. Identifiable code examples use language-labelled fenced blocks (Python, SQL, JSON, YAML, Bash, Scala, and others). Headings, section labels, lists, and paragraph spacing were also cleaned up without rewriting the explanations.

The audit found 173 rendered Markdown tables and 605 fenced code blocks across the topic notes, with balanced fences and no remaining standalone language labels. A CSS snippet is included at `.obsidian/snippets/data-engineering.css` to improve heading hierarchy, spacing, tables, and code-block readability.

To enable it:
1. Open **Settings → Appearance**.
2. Find **CSS snippets**.
3. Refresh snippets if needed.
4. Turn on `data-engineering`.

For the best rendering, use **Reading view** or **Live Preview**. In Source mode, Markdown syntax is visible by design.

## Navigation

- `Data Engineering/00 - Home` is the starting page.
- Subject folders contain topic notes and subject indexes.
- `Data Engineering/99 - Reference` contains the topic index, missing-topic list, and recovery notes.
- `Attachments` contains the individual PDFs.
- Obsidian wikilinks (`[[...]]`) connect the home page, subject indexes, topic notes and PDFs.

## Source integrity and gaps

The explanation text is retained from the exported conversations. Formatting markers were added around headings, lists and identifiable code snippets; the explanations were not rewritten.

- Delta Live Tables remains incomplete because its shared page did not expose the answer.
- Four workbook topics had no public share link: SQL clustered/non-clustered indexes, PySpark cheat sheet, GenAI, and GenAI jargon.
