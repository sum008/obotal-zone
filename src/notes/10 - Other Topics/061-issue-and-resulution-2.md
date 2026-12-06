---
type: study-topic
area: Data Engineering
topic: "Issue and Resolution 2: History Table Performance Degradation"
source_url: "https://chatgpt.com/share/684ee927-8ee4-8001-a57d-bba03fd5f2a5"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/10-other-topics
---

# Issue and Resolution 2: History Table Performance Degradation

**Source:** https://chatgpt.com/share/684ee927-8ee4-8001-a57d-bba03fd5f2a5

---

## Background

A history table was being used 28 times within a single job for various GROUP BY operations. Examples:
- `SELECT *` or `SELECT MIN(row_date)` grouped by column 1 and column 2
- `SELECT *` grouped by column 2 and column 3
- Pattern repeated across different column combinations

The table was accessed 28 times total in the job.

---

## Symptoms and Performance Degradation

| Phase | Runtime | Status |
|-------|---------|--------|
| Initial | ~30 minutes | Success |
| Degraded | ~1.5 hours | Success |
| Failed | >3 hours | Failure (killed) |
| Retry | >3 hours | Failure (killed) |

**Executor behavior:** Tasks ran extremely long without completing. In some cases, executors couldn't send heartbeats, causing Spark to mark them as dead and trigger retries/failures.

This indicated resource exhaustion or inefficient query patterns—not just insufficient resources—especially given the same table was repeatedly grouped by different columns.

---

## Attempted Solution: Resource Increase

The team increased compute/memory resources hoping executors could handle the load. **This failed**—job still ran 3+ hours and failed, requiring manual kill.

**Key insight:** Root cause was not resource insufficiency but deeper logic/structure issues—redundant reads, lack of reuse, unoptimized queries.

---

## Root Cause (Identified in Follow-up Analysis)

The history table was partitioned on `load_date`. Over time, newer partitions accumulated significantly more data than older ones, creating severe **data skew**. When Spark read the table, all part files across partitions were scanned, and tasks received vastly different data volumes—some tasks processed hundreds of records, others tens of thousands.

This inequitable task distribution caused **task stragglers**, where delayed tasks became bottlenecks affecting overall job performance.

---

## Solution (Implemented in Follow-up)

Created a nightly pre-processing job that:
1. Reads all data from history table **without partitioning**
2. Writes to an intermediate table with **even repartitioning**
3. Production job reads from balanced intermediate table

**Result:** Normalized task distribution, eliminated stragglers, significantly improved performance.

---

## Key Learnings

| Lesson | Explanation |
|--------|-------------|
| **Repeated table scans = redundant I/O** | Reading same table 28 times with different groupings is extremely inefficient |
| **Resource scaling doesn't fix skew** | Adding executors won't help if data distribution is fundamentally unbalanced |
| **Pre-aggregation/intermediate tables** | Materializing balanced data once avoids repeated skew in downstream jobs |
| **Partition strategy matters** | Time-based partitioning often creates skew as data volumes grow over time |

---

## Related Files

- [[061-issue-and-resulution-2-conversation-2]] — Detailed root cause analysis and solution implementation
- [[009-pyspark-partitionby-vs-bucketby]] — Partitioning strategies
- [[033-pyspark-repartition-vs-coalesce]] — Repartitioning techniques