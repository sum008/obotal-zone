---
type: study-topic
area: SQL / Streaming
topic: "Inner Joins Explanation"
source_status: "user-supplied source; extracted and formatted"
tags:
  - data-engineering/study-note
  - data-engineering/02-sql-and-databases
---

# Inner Joins Explanation

> An inner join emits a result when matching elements exist on both sides; time semantics matter.

**Related subject:** [[SQL and Databases]] · [[Data Engineering Home]]

## Visual map

```mermaid
flowchart LR
 A[Left stream / relation] --> C{Matching key?}
 B[Right stream / relation] --> C
 C -->|Yes| D[Emit joined record]
 C -->|No| E[No output for unmatched element]
```

## Inner join semantics

| Left-side element | Right-side match | Output |
|---|---|---|
| Has matching key | Has matching key | Joined result emitted |
| No matching key | No matching key | No inner-join output |
| One-to-many match | Multiple matching rows | One output per matching pair |

In stream processing, the key question is not only whether keys match, but also **when** the system considers elements eligible to match. Time-agnostic joins and windowed joins have different operational semantics.


## Detailed explanation and examples

The section below preserves the supplied explanation in full, with formatting normalized for easier reading. It may include repeated examples or follow-up questions from the original conversation; these are retained rather than summarized away.

Inner Joins Explanation

can you explain about inner joins method on page 37

Let’s slow this down and walk through Inner Joins as explained on page 37 of Streaming Systems: The

What, Where, When, and How of Large-Scale Data Processing, the way the book wants you to think

about them—not the way SQL textbooks usually do.

I’ll stay very close to the book’s mental model and vocabulary.

What “INNER JOIN” really means in this book (page 37)

On page 37, inner joins are introduced under time-agnostic processing. That phrase is doing a lot of

work.

### The key idea is:

An inner join does not require time to be part of the logic.

That sounds strange if you’re coming from Spark or Flink, where joins are almost always windowed. The

book is deliberately challenging that assumption.

The core definition (streaming perspective)

An INNER JOIN produces output only when matching elements from both sides exist.

If a record arrives on the left side alone → nothing is emitted

If a record arrives on the right side alone → nothing is emitted

When both sides have matching keys → emit the joined record

That’s it. No clocks. No windows. No watermarks. No waiting for “completeness”.

This is why the book classifies inner joins as time-agnostic.

“If you care only about the results of a join when an element from both sources arrive, there’s no

temporal element to the logic.” streaming-systems-the-what-wher…

Inner Joins Explanation

What actually happens inside the engine

Think like a streaming engine author for a moment.

### You have two unbounded streams:

Stream L

Stream R

Both keyed on the same join key.

Step-by-step mechanics

### 1. A record arrives on L

The engine stores it in state

No output yet

### 2. A record arrives on R

The engine checks: “Do I already have a matching L?”

If yes → emit joined result

If no → store it and wait

### This is exactly what Figure 1-6 on page 37 illustrates:

streaming-systems-the-what-wher…

joins happen when matches are observed, not when time passes.

Why this works without windows

### Here’s the philosophical move the book makes:

Inner joins do not care about missing data

They only care about confirmed matches

### Contrast that with outer joins:

Outer joins must answer: “What if the other side never arrives?”

That question forces time into the model

Hence windows, timeouts, watermarks

Inner joins dodge this entirely by refusing to speculate.

No match? No opinion.

Inner Joins Explanation

The hidden cost: state grows forever

The book briefly hints at this, and it’s important.

“You’d likely want some sort of garbage collection policy for unemitted partial joins.”

streaming-systems-the-what-wher…

### Translation:

If a left record arrives and its matching right record never arrives

That left record will sit in state forever

This is a correctness-safe but memory-dangerous choice

### Real systems eventually add:

TTLs

Time-based cleanup

Or windows (which turn it into a windowed join)

But conceptually, the pure inner join itself does not require them.

Why this matters (and why page 37 is sneaky)

### Page 37 is quietly teaching you something profound:

Streaming joins are not “windowed joins by default.”

Windowing is a policy decision, not a mathematical requirement.

### The book later builds on this to show:

FULL OUTER joins as the primitive

INNER joins as “FULL OUTER + filtering”

Windows as bounds on uncertainty, not join logic

### If you internalize page 37 properly, later chapters on:

TVRs (time-varying relations)

Temporal joins

Watermark-driven correctness

suddenly feel inevitable rather than confusing.

Inner Joins Explanation

One-line mental model (worth memorizing)

An inner join in streaming is just “wait until both sides exist, then emit.” Time only enters when

you start worrying about absence.

That single sentence unlocks half the book.

Next natural continuation—when you’re ready—is to contrast this with LEFT / RIGHT / FULL OUTER

joins, where time becomes unavoidable and the entire watermark machinery enters the story.

## Source and extraction notes

- Source file: `Inner Joins Explanation.pdf` or `Inner Joins Explanation.md` from `obsedian_contents.zip`.
- Full text extracted from the supplied PDF (Inner Joins Explanation.pdf). Page headers, footers and repeated chat speaker labels were removed; explanatory content was retained.
- A few PDF tables were extracted by the PDF text layer as separated cell fragments. Where this occurred, the original extracted values remain in the detailed section and a clean study table is provided in the quick-reference section above when the structure is clear.


## Related concepts

- [[Streaming and Event Processing]]
- [[event-time-vs-processing-time-windowing]]
