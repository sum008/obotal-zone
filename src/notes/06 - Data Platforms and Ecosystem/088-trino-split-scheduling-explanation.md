---
type: study-topic
area: Data Engineering
topic: "Trino: Split Scheduling Explanation"
source_url: "https://chatgpt.com/share/69482090-16c8-800b-89df-32e152bf98f5"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# Trino: Split Scheduling Explanation

**Source:** https://chatgpt.com/share/69482090-16c8-800b-89df-32e152bf98f5

---

## Mental Scaffolding (Very Important)

In Trino (and Presto), query execution has a strict hierarchy:

```
Query → Stages → Tasks → Splits
```

If this hierarchy isn't crystal clear, split scheduling feels mysterious. So here's the precise meaning:

- **Stage:** A fragment of the query plan that can be executed independently once its inputs are available
- **Task:** A stage instance running on a single worker node
- **Split:** The smallest unit of data work. Think: "Read this slice of an S3 file", "Scan this HDFS block", "Pull this shard from a connector". Splits are **not** compute logic — they are data access instructions.

---

## What is Split Scheduling?

Split scheduling answers: **When should splits be created and made available to tasks?**

In Trino, splits are not all created upfront. They are produced dynamically by connectors (Hive, Iceberg, etc.) and consumed incrementally.

### Why This Matters

| If you generate all splits eagerly... | If you generate them lazily... |
|--------------------------------------|--------------------------------|
| You blow up memory for large tables | You can overlap I/O and compute |
| You lose the ability to adapt to runtime conditions | You can throttle memory and network usage |

Trino chooses **lazy, streaming split generation**.

---

## Split Scheduling: Step by Step

### 1. Stage Becomes Eligible for Execution

A stage becomes runnable when its dependencies (upstream stages) satisfy the scheduling policy (all-at-once vs phased). At this point, the scheduler asks the connector: *"Start giving me splits for this stage."*

### 2. Connector Produces Splits Incrementally

Each connector implements a `SplitManager`. Instead of returning all splits at once, it returns them in batches:

- "Here are 50 splits"
- "Here are 50 more"
- "No more splits (end-of-stream)"

This design is crucial:
- It prevents overwhelming the cluster
- It allows backpressure from the scheduler

**This is split scheduling in action:** controlling when splits appear in the system.

### 3. Scheduler Decides Whether to Accept More Splits

The scheduler may say: *"Give me more splits"* or *"Pause, the cluster is saturated"*.

This decision is influenced by:
- Number of running tasks
- Memory pressure
- Output buffer utilization
- Downstream congestion

So split scheduling is **adaptive**, not static.

---

## What is Split Assignment?

Split assignment answers a different question: **Once a split exists, which task (and worker) should execute it?**

This is where Trino behaves very differently from Spark.

### Split Assignment: The Core Rules

When a split is ready, the scheduler assigns it to a task based on:

#### 1. Data Locality (Best Effort)
If a split corresponds to data on:
- The same worker node → preferred
- Same rack → acceptable
- Remote → last resort

Unlike Hadoop-era systems, locality is a **hint**, not a requirement. Network is cheaper than idle CPUs.

#### 2. Load Balancing
Each task has:
- A maximum number of running splits
- A queue for pending splits

The scheduler tries to:
- Evenly distribute splits across tasks
- Avoid "hot" workers with too many splits

This is why Trino can scan massive datasets smoothly without stragglers.

#### 3. Stage-Specific Constraints
Some stages have special behavior:

| Stage Type | Behavior |
|------------|----------|
| Hash build side (joins) | Splits assigned early; must finish before probe-side splits are allowed (in phased mode) |
| Streaming/probe side | Split assignment may be delayed; prevents memory explosion from partial hash tables |

This is where split assignment interacts tightly with stage scheduling.

---

## Why Trino Separates Scheduling from Assignment

This is subtle but powerful.

| Concept | Controls |
|---------|----------|
| Split scheduling | **Availability** — when work enters the system |
| Split assignment | **Placement** — where that work executes |

By separating them, Trino gains:
- **Backpressure control**
- **Smarter memory usage**
- **Dynamic adaptation to skewed data**

Spark, by contrast, largely couples these two decisions.

---

## Concrete Example: Hash Join on S3

```sql
SELECT *
FROM orders o
JOIN customers c
ON o.cust_id = c.id
```

**Build side: customers**
- Scheduler enables the build stage
- Connector starts producing customer splits
- Splits are scheduled gradually
- Assigned to tasks until hash tables are fully built

**Probe side: orders**
- Split scheduling is **paused**
- No probe splits assigned yet
- Memory stays under control

**Only after build completion:**
- Scheduler enables probe stage
- Orders splits are scheduled and assigned aggressively

This behavior is impossible without careful split scheduling and split assignment.

---

## Why This Design Fits Trino's Use Cases

Trino was built for:
- Interactive analytics
- Shared clusters
- High concurrency
- Unpredictable workloads

So it optimizes for:
- Low latency
- Memory safety
- Fairness across queries

**Splits are the throttle valve.**

---

## One Sentence Summary (The Paper's Spirit)

> **Split scheduling controls when work enters the system. Split assignment controls where that work executes. Together, they let Trino behave like a careful air-traffic controller rather than a "launch everything and pray" batch engine.**

---

## Deep Dive: Dissecting the Key Statements

> "Split scheduling decides availability. Split assignment decides placement. By separating them, Trino gains: Backpressure control, Smarter memory usage, Dynamic adaptation to skewed data. Spark, by contrast, largely couples these two decisions."

### "Split Scheduling Decides Availability"

**Availability = "Does this unit of work exist yet?"**

In Trino, a split is not born automatically just because a query starts. A split only exists when:
1. The stage is allowed to run
2. The scheduler asks the connector for more work
3. The system has capacity to absorb it

So split scheduling is about **time**.

**Analogy:** Think of a tap on a water pipe:
- Closed tap → no water (no splits)
- Slightly open → slow flow
- Fully open → flood

Trino keeps its hand on that tap.

**Why this matters:** If splits are not yet available:
- Tasks cannot read data
- Memory is not allocated
- Network buffers stay empty
- Nothing downstream can blow up because the work simply doesn't exist yet.

---

### "Split Assignment Decides Placement"

**Placement = "Where does this work run?"**

Once a split exists, it must be placed somewhere:
- Which worker?
- Which task on that worker?

This is split assignment. **Placement is about space, not time.**

Assignment considers:
- Worker load
- Data locality
- Current memory usage
- Fairness across tasks

If a split is assigned, that worker:
- Opens files
- Allocates buffers
- Starts processing immediately

**Assignment is the moment work becomes real.**

---

### Why Separating Availability and Placement Is Powerful

Many systems fuse these steps: *"Create work → immediately assign it"*. Trino does not. It says:
1. "Should this work exist at all right now?"
2. "If yes, where should it go?"

That separation unlocks three big superpowers:

#### 1. Backpressure Control
Backpressure means: *"Slow down the producer because consumers are overloaded"*

In Trino:
- Split scheduling = producer
- Tasks = consumers

If output buffers are full, downstream stages are slow, or memory pressure rises:
- Scheduler simply stops requesting new splits
- No new splits become available
- Assignment dries up naturally

**Crucially:** No need to kill tasks, no need to spill aggressively, no cascading failures. The work never enters the system.

In a coupled system, you can't do this cleanly — because the work already exists.

#### 2. Smarter Memory Usage
Memory explosions happen when too many splits are active at once (each split holds buffers, pages, hash tables).

Trino's trick: **Limit availability first, then fine-tune placement.**

Example: Hash join build side
- Each split builds part of a hash table
- Trino can say: "Only 10 build splits exist right now", "Assign them to 10 tasks", "Wait until memory stabilizes before creating more"

This is fundamentally different from creating 1,000 splits, assigning them everywhere, and hoping memory survives.

**Memory safety comes from not creating work, not just scheduling it better.**

#### 3. Dynamic Adaptation to Skewed Data
Skew = some splits are tiny, some are monsters.

Because Trino creates splits incrementally and assigns them dynamically, it can react in real time:
- A worker finishes small splits fast → gets more
- A worker stuck on a huge split → stops receiving new ones
- Scheduler notices imbalance → adjusts future assignment

If all splits were created and assigned upfront, this adaptation is impossible. The system would already be committed to bad decisions.

---

### Why Spark "Largely Couples These Decisions"

In Apache Spark:
- Splits (partitions) are usually **known upfront**
- **Tied directly to tasks**
- Creating work and assigning it are effectively **one step**

Once a stage starts:
- All tasks exist
- All partitions are logically assigned

Backpressure happens **after the fact** (spilling, recomputation).

Spark handles overload by:
- Spilling to disk
- Recomputing partitions
- Retrying failed tasks

**Trino avoids overload by never creating excess work in the first place.**

That's a philosophical difference, not just an implementation detail.

---

## The Deep Idea

| Trino | Spark |
|-------|-------|
| Treats work like a **fluid**: let it flow only when there's room, route it where pressure is lowest | Treats work like a **batch**: define it upfront, deal with consequences later |
| Optimized for: interactive, shared, memory-tight | Optimized for: batch, resilient, disk-friendly |

Neither approach is "better" universally. They're optimized for different worlds.

Those four lines in the paper are basically saying:
> *"We don't just schedule tasks. We control the existence of work itself."*

That's the subtle power.