---
type: study-topic
area: Data Engineering
topic: "Issue and Resolution 2: Data Partitioning Analysis (Deep Dive)"
source_url: "https://chatgpt.com/share/684ee955-0f10-8001-8937-12ebc08920e0"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/10-other-topics
---

# Issue and Resolution 2: Data Partitioning Analysis (Deep Dive)

**Source:** https://chatgpt.com/share/684ee955-0f10-8001-8937-12ebc08920e0

---

## Problem Identification and Initial Observations

A job began failing repeatedly. Initial attempts to add more resources (data sources/processing nodes) failed. Deeper investigation revealed **executor imbalance**: certain executors were overloaded fetching/processing large record volumes while others were underutilized. Root cause traced to data partitioning and storage in the history table.

---

## Cause: Skewed Data Distribution in Partitions

The history table was partitioned on `load_date`. Over time, data growth caused newer partitions to accumulate significantly more records than older ones.

**Example progression:**
| Date | Part Files | Approx Records |
|------|------------|----------------|
| Jan 1, 2021 | 5 | ~500 |
| Jan 2, 2021 | 5 | ~500 |
| Jan 10, 2025 | Many | ~10,000+ |

**Resulting skew:** When the table was read, **all part files were scanned**—including old tiny files and new massive files. Spark assigned tasks per file:
- Some tasks: few hundred records (old partitions)
- Some tasks: tens of thousands (new partitions)

This inequitable distribution created **task stragglers**—delayed tasks bottlenecking overall job performance.

---

## Implemented Solution: Intermediate Table for Even Distribution

**Pre-processing step (nightly job):**
1. Read **all data from history table without partitioning** (ignore `load_date` partitioning)
2. Write entire dataset to an **intermediate table** with balanced repartitioning
3. Process takes ~2–4 minutes

**Result:** Data evenly distributed across partitions, eliminating skew.

---

## Operational Strategy: Scheduled Night Job

**Automation:**
- Nightly job scheduled at 10 PM (after prediction job completes)
- Reads history table → refreshes intermediate table
- Next day's production job reads from balanced intermediate table

**Benefits:**
- Balanced partitions → even workload distribution
- Reduced execution time
- Optimal executor utilization
- Daily ingestion spikes in history table don't affect main job

---

## Repartitioning Strategy Details

The transcript indicates the intermediate table is built **without preserving the original `load_date` partitioning**. The focus is eliminating skew, not preserving partitions.

**Inferred implementation (best practice):**

```python
# Read full history table (ignoring partitioning)
history_df = spark.read.parquet("s3://bucket/history_table")

# Repartition uniformly - options:
# Option 1: Fixed partition count (good for even distribution)
balanced_df = history_df.repartition(100)

# Option 2: Hash-based on non-skewed column (e.g., user_id, event_id)
balanced_df = history_df.repartition(100, "user_id")

# Option 3: Range-based for ordered data
balanced_df = history_df.repartitionByRange(100, "event_timestamp")

# Write intermediate table (unpartitioned or on non-skewed column)
balanced_df.write.mode("overwrite").parquet("s3://bucket/history_intermediate")
```

**Intermediate table design options:**
- **Unpartitioned** — for small-to-medium tables, simplest
- **Partitioned on non-skewed column** — region, event_type, etc.
- **Bucketed** — if using Hive/Delta with bucketBy

---

## Why This Works

| Original Problem | Solution Mechanism |
|------------------|-------------------|
| `load_date` partitioning → skew over time | Ignore original partitioning entirely |
| Newer dates = massive partitions | Uniform repartition by record count or hash |
| Task stragglers from file-size variance | Equal-sized partitions → equal task work |
| Repeated skew in daily jobs | One-time nightly rebalance → all downstream jobs benefit |

---

## Key Learnings

| Lesson | Explanation |
|--------|-------------|
| **Time-based partitioning often creates skew** | Data volume typically grows over time, making recent partitions disproportionately large |
| **Reading partitioned table scans ALL files** | Even tiny old partitions get read, creating many tiny tasks alongside massive ones |
| **Nightly rebalance is cheaper than fixing downstream** | One 4-minute job prevents hours of straggler delays in multiple downstream jobs |
| **Intermediate tables are a valid pattern** | Materialized balanced views are common in medallion architectures (Silver layer) |
| **Repartitioning strategy must match query patterns** | Hash on join keys, range on time-series, fixed count for general analytics |

---

## Related Files

- [[061-issue-and-resulution-2]] — Initial issue summary
- [[009-pyspark-partitionby-vs-bucketby]] — Partitioning strategies
- [[033-pyspark-repartition-vs-coalesce]] — Repartitioning techniques
- [[040-pyspark-bucketby-with-orderby]] — Bucketing with ordering