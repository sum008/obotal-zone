---
type: study-topic
area: Data Engineering
topic: "PySpark Glue: Cluster Resources with Salting (Project for Interview)"
source_url: "https://chatgpt.com/share/6889cf05-bf2c-800b-9fed-1a905c729d98"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# PySpark Glue: Cluster Resources with Salting (Project for Interview)

**Source:** https://chatgpt.com/share/6889cf05-bf2c-800b-9fed-1a905c729d98

---

## Understanding Glue Worker Memory: G.2X Breakdown

**Question:** "In my calculations, which memory is spark.executor.memory? Is it 31 GB after we left 1 GB for OS?"

**Direct Answer:** In your case, `spark.executor.memory = 30 GB`, not 31 GB.

### Glue G.2X Memory Breakdown (32 GB Total)

| Component | Memory |
|-----------|--------|
| Total Physical Memory (Glue G.2X) | 32 GB |
| Reserved for OS/YARN/Overhead | 2 GB (1 GB for OS/YARN + 1 GB spark.executor.memoryOverhead) |
| **spark.executor.memory** | **30 GB** |

So Spark sees:
```python
spark.executor.memory = 30g
spark.executor.memoryOverhead = 2g  # Glue automatically sets this
```

### Explanation

In Spark (and Glue):
- **spark.executor.memory** = memory available on-heap (usable by RDDs/DataFrames, shuffle, and Spark's execution/caching engine)
- **spark.executor.memoryOverhead** = off-heap memory reserved for:
  - Serialization (e.g., Kryo)
  - Shuffle buffering
  - JVM metaspace
  - Python workers (if using PySpark)
  - Native libs (e.g., Hadoop I/O)

**Formula:** `Total container memory = spark.executor.memory + spark.executor.memoryOverhead`

In AWS Glue: The executor is pre-packaged, so AWS automatically reserves 2 GB overhead (not configurable). You don't directly set `spark.executor.memory` — it's derived from worker size minus 2 GB overhead.

### Detailed G.2X Breakdown

| Glue G.2X Worker | Value |
|------------------|-------|
| Total Memory | 32 GB |
| Overhead | 2 GB (non-configurable) |
| **spark.executor.memory** | **30 GB** |
| **spark.executor.memoryOverhead** | **2 GB** |
| spark.reserved.memory (inside executor memory) | ~300 MB |
| Unified memory (after reserved) | ~29.7 GB |
| Execution + Storage (0.6 fraction) | ~17.82 GB |
| Execution Memory | ~8.9 GB |

### Final Takeaway

In your calculations:
```python
spark.executor.memory = 30 GB
```
You can ignore the OS 1 GB separately, because AWS Glue already handles that by reserving 2 GB total overhead (OS + off-heap).

So you don't need to subtract anything manually — just assume:
```python
spark.executor.memory = total_worker_mem - 2g
```

---

## Designing Cluster for Heavy Joins & Aggregations

Designing a Spark/Glue cluster based on input data size and transformation types (joins, aggregations, shuffles) requires more than just memory calculations. Here's a comprehensive guide tailored to scenarios with G.2X, 20 workers, and operations involving heavy aggregations and possible skewed data.

### Core Considerations for Cluster Sizing & Design

#### A. Data Volume & Partitioning
- **Input:** ~2 TB of data
- **Ideal partition size:** ~256 MB – 1 GB
- **Target:** ~2000–8000 partitions (for 2 TB), depending on transformation and memory
  - Too few partitions: under-utilized cluster, long tasks
  - Too many: overhead from task scheduling & serialization

#### B. Transformation Types Matter

**Heavy Joins:**
- Cause shuffle → network + disk I/O
- Require memory for hash maps or sort buffers

**Aggregations (groupBy, window functions):**
- Also shuffle-intensive
- Data must be reshuffled to ensure all same-key records land together

**Sorts & Joins (esp. SortMergeJoin):**
- Need large spill-to-disk buffers if memory isn't enough

#### C. Shuffle Size Estimation
- **Before salting or skew mitigation:** `Shuffle = (input data size) × (number of shuffling stages)`
- For heavy groupBy/join: assume 1.2× to 2× shuffle amplification
- For 2 TB input: **Shuffle size ≈ 2 TB – 4 TB**

This directly affects:
- Disk usage
- Memory pressure
- Network bandwidth

---

### Designing for Performance: Key Considerations

Building on top of your G.2X setup (32 GB, 8 cores/worker):

#### Number of Executors
- AWS Glue gives 1 executor per worker (unless dynamic allocation kicks in)
- With 20 G.2X workers: 20 executors × 8 cores = **160 task slots**

#### Executor Memory
| Metric | Value |
|--------|-------|
| Total | 32 GB |
| Overhead | 2 GB (for OS and off-heap) |
| spark.executor.memory | ~30 GB |
| Available Unified Memory | ~29.7 GB |
| 60% for execution + storage | ~17.82 GB |
| Execution Memory | ~8.9 GB |

You can process ~6–8 GB per task if the task doesn't spill or shuffle too much.

#### Optimize Partition Count
- Start with: `input_data_size / 512 MB = 4096 partitions`
- Adjust based on shuffle & memory — 6000–8000 is safe if cluster can handle parallelism

#### Shuffle Handling
- Shuffle is written to disk → ensure disk bandwidth is high (local disk temp spill)
- Memory is needed to hold partial hash maps (in aggregations or joins)
- If not enough, Spark spills to disk → performance degradation

#### Join Strategy Tuning
- Use broadcast join if one side < 100 MB: `spark.sql.autoBroadcastJoinThreshold = 104857600`
- Avoid skew by:
  - Salting skewed keys
  - Splitting large partitions
  - Using map-side aggregation

#### GC and Memory Pressure
- Large executors need tuned GC (G1GC is default in Glue)
- Consider:
  ```python
  spark.memory.fraction = 0.6
  spark.memory.storageFraction = 0.5
  ```

---

### Cluster Planning Based on Data Volume + Shuffle

| Input Volume | Shuffle Multiplier | Est. Shuffle Size | Suggested Cluster Change |
|--------------|-------------------|-------------------|-------------------------|
| 2 TB | ×2 | ~4 TB | Ensure 5000–8000 partitions, possibly 30–40 G.2X workers |
| 2 TB | ×1.5 | ~3 TB | 20–25 G.2X workers may suffice with tuning |

You don't need to increase workers if:
- You're salting well
- You're spilling to disk efficiently
- You don't have tight SLA

---

### Final Tips

- Enable compression: `spark.sql.shuffle.partitions` and parquet compression
- Reduce number of shuffles: cache when reused
- Use `coalesce()` after `reduceByKey`/aggregation for optimal partition count
- Monitor with Spark UI for:
  - Stage duration
  - Shuffle read/write
  - Spill

---

## Glue Cluster Resource Planning Template (Calculator)

Here's a practical and reusable calculator to help you plan AWS Glue cluster resources, focusing on memory, partition sizing, and shuffle impact. Ideal when estimating your cluster for heavy aggregations, joins, and large data volumes.

### Assumptions
- Worker type: G.1X (16 GB, 4 cores) or G.2X (32 GB, 8 cores)
- Overhead: 2 GB for OS
- `spark.memory.fraction = 0.6` → 60% unified memory
- `spark.memory.storageFraction = 0.5` → 50% of unified is execution memory

### A. Input Parameters

| Parameter | Value (Example) | Notes |
|-----------|-----------------|-------|
| Data size | 2 TB | Your input data volume |
| Number of workers | 20 | Adjust based on worker type |
| Worker type | G.2X | G.1X = 16 GB, G.2X = 32 GB |
| Memory per worker | 32 GB | Total memory |
| Cores per worker | 8 | Total vCores |
| Overhead memory | 2 GB | Reserved for OS, JVM, daemons |
| spark.memory.fraction | 0.6 | Controls unified memory |
| spark.memory.storageFraction | 0.5 | Execution memory = 0.5 * unified |

### B. Derived Values

| Metric | Formula/Logic | Result |
|--------|--------------|--------|
| Usable memory | = Memory per worker - Overhead | e.g., 30 GB |
| Unified memory (0.6) | = Usable memory × 0.6 | 18 GB |
| Execution memory | = Unified memory × 0.5 | 9 GB |
| Memory per core | = Execution memory / cores per worker | ~1.12 GB/core |
| Total cluster memory | = #Workers × Execution memory | 180 GB |
| Total available task slots | = #Workers × cores/worker | 160 tasks |

### C. Partition/Shuffle Estimation

| Estimation | Formula/Logic | Example |
|------------|--------------|---------|
| Target partition size | 512 MB–1 GB | ~1 GB |
| #Partitions for 2 TB | = Data size / Target partition size | 2000 |
| Shuffle multiplier | 1.5 – 2.5 (based on groupBy, joins, etc.) | 2× |
| Estimated shuffle size | = Data size × Shuffle multiplier | ~4 TB |
| Partition count after shuffle | = Shuffle size / 512 MB | ~8000 |

### D. Recommendation Logic

```
Total Execution Memory ≥ Total Shuffle Size / parallelism degree
```

E.g., 180 GB execution mem (across 160 tasks) → You can handle up to ~1.1 GB shuffle per task without spilling

### E. Optional Cluster Scaling Formula (based on Shuffle)

**Minimum # of workers needed (for target 1 GB/task):**

```
= CEILING((Shuffle Size in GB) / (Execution memory per core))
```

For example:
```
4000 GB shuffle / 1.12 GB per core = ~357 cores needed → 45 G.2X workers
```

---

### Usage

1. Plug your real data volume
2. Adjust transformation multiplier based on your use-case (joins = 2×, simple filters = 1.2×)
3. Decide number of workers based on "memory per core" availability