---
type: study-topic
area: Data Engineering
topic: "Trino: Stage Scheduling"
source_url: "https://chatgpt.com/share/6947f058-f104-800b-8e80-9c0317dd8570"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# Trino: Stage Scheduling

**Source:** https://chatgpt.com/share/6947f058-f104-800b-8e80-9c0317dd8570

---

## Overview

Let's decode stage scheduling the way a query engine engineer would explain it. At a high level, Trino (formerly Presto) executes a query as a graph of stages. Each stage is a chunk of work (scan, join, aggregate) broken into many parallel tasks that run on workers. The key question is: **when are those stages allowed to start?**

## Mental Model

Think of a query plan as a directed data-flow graph:

```
Scan → Join → Aggregate → Output
```

Edges mean "produces data for".

Now the question is: Do we start everything at once, or do we wait for some stages to finish before starting others?

Trino gives you two philosophies of impatience.

---

## 1. All-at-Once Scheduling (Speed First)

### What It Does

All stages are scheduled concurrently as soon as the query starts:
- Scan starts producing data
- Join starts consuming data immediately
- Aggregation starts as soon as partial results exist

This is **pipelined execution**.

### Why This Minimizes Wall-Clock Time

No stage waits for another to "finish". Data flows continuously through the pipeline. Think of it like an assembly line: the moment the first part is ready, the next worker grabs it.

### Who Benefits

| Use Case | Scheduling |
|----------|------------|
| Interactive analytics | All-at-once |
| Dashboards | All-at-once |
| Ad-hoc queries | All-at-once |
| A/B test queries | All-at-once |
| Developer exploration | All-at-once |

If the user is waiting, you want the first rows fast, not perfect memory hygiene.

### The Cost

**Memory pressure.** Multiple stages run simultaneously:
- Scan buffers
- Join buffers
- Aggregation states

This is fine for short, interactive queries—but dangerous for huge batch jobs.

---

## 2. Phased Scheduling (Discipline First)

### What It Does

Trino becomes patient and methodical. It analyzes the data-flow graph and groups stages that must start together — these are "strongly connected components".

Those groups are:
- Started together
- Executed in topological order (upstream → downstream)

In simple terms: **Finish what must be finished before starting the next dependency.**

### The Hash Join Example (Key Insight)

In phased mode:
1. The **build side** of the hash join runs first
2. The **hash table is fully built in memory**
3. Only then does the **probe (streaming) side** start

**Why?** If you stream probe rows while the hash table is still growing:
- You need both build memory + probe buffers
- Memory usage explodes
- For batch jobs, this is disastrous

Phased execution says: *"Build the damn hash table first. Then stream."* This dramatically improves memory efficiency.

---

## Why Two Policies Exist

Because Trino serves two very different worlds:

| Use Case | Scheduling |
|----------|------------|
| Interactive analytics | All-at-once |
| Dashboards | All-at-once |
| Ad-hoc queries | All-at-once |
| Large batch analytics | Phased |
| Nightly ETL-style queries | Phased |

One favors time, the other favors space. Physics hasn't been repealed yet—you pick which resource you burn.

---

## Final Scheduler Step (Demystified)

> "When the scheduler determines that a stage should be scheduled according to the policy, it begins to assign tasks for that stage to worker nodes."

**Translation:** Once Trino decides when a stage may start (now vs later), it:
1. Splits the stage into tasks
2. Assigns those tasks to worker nodes
3. Execution begins under the chosen policy

No magic. Just disciplined orchestration.

---

## Why This Matters for You (As a Data Engineer)

This is why:
- Trino can feel insanely fast for interactive queries
- Yet still survive massive batch workloads without OOMs
- Join order + join type matter far more than people expect

This scheduling choice is one of Trino's quiet superpowers.

---

## Next Natural Rabbit Holes to Explore

- How Trino decides which policy to use
- How exchange operators enforce these phases
- Why some queries suddenly flip from pipelined to blocked execution

Those are where performance intuition turns into real power.