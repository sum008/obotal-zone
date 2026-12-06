---
type: study-topic
area: Data Engineering
topic: "PySpark: Join Strategies"
source_url: "https://chatgpt.com/share/6887121a-6888-800b-ae20-273d9f53a155"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Join Strategies

**Source:** https://chatgpt.com/share/6887121a-6888-800b-ae20-273d9f53a155

---

*Note: The original export failed to recover content. This document covers the core PySpark join strategies based on Spark's execution model.*

## Overview

Spark's Catalyst optimizer automatically selects the most appropriate join strategy based on:
- DataFrame sizes
- Join key types
- Available memory
- Configuration settings

Understanding these strategies helps with performance tuning and debugging.

## Join Strategies in Spark

### 1. Broadcast Hash Join (BHJ)

**When Used:** One DataFrame is small enough to fit in memory on each executor.

**How It Works:**
- The smaller DataFrame is broadcast to all executor nodes
- Each executor builds a hash table from the broadcasted data
- The larger DataFrame is streamed through, performing lookups against the hash table

**Configuration:**
```python
# Default threshold: 10MB
spark.conf.set("spark.sql.autoBroadcastJoinThreshold", "10MB")

# Disable broadcast join
spark.conf.set("spark.sql.autoBroadcastJoinThreshold", "-1")
```

**Advantages:**
- No shuffle required for the large DataFrame
- Fastest join for small-to-medium datasets

**Limitations:**
- Broadcast DataFrame must fit in executor memory
- Network overhead to broadcast to all executors

### 2. Shuffle Hash Join

**When Used:** Both DataFrames are too large for broadcast, but one can fit in memory per partition after shuffling.

**How It Works:**
- Both DataFrames are shuffled (repartitioned) by the join key
- Each partition builds a hash table from one side
- The other side probes the hash table

**Advantages:**
- Works with larger datasets than broadcast join
- Efficient when data is evenly distributed

**Limitations:**
- Expensive shuffle operation
- Can suffer from data skew

### 3. Sort Merge Join (SMJ)

**When Used:** Default for large datasets when neither broadcast nor shuffle hash join is suitable.

**How It Works:**
- Both DataFrames are shuffled by join key
- Data within each partition is sorted by join key
- Merge phase: sorted streams are merged together

**Advantages:**
- Handles very large datasets
- Efficient for range joins and non-equi joins
- No memory pressure for hash tables

**Limitations:**
- Expensive sort operation (O(n log n))
- Requires shuffle

### 4. Cartesian Join (Cross Join)

**When Used:** No join condition or cross join explicitly requested.

**Warning:** Produces Cartesian product—row count = left_rows × right_rows. Avoid unless intentional.

## Join Selection Logic (Catalyst Optimizer)

```
1. If join is cross join → Cartesian Join
2. Else if one side < broadcast threshold → Broadcast Hash Join
3. Else if join keys are sortable and:
   - No equi-join condition OR
   - Data is too large for hash join
   → Sort Merge Join
4. Else → Shuffle Hash Join
```

## Controlling Join Strategy

### Hints (Spark 3.0+)

```python
# Force broadcast join
df1.join(broadcast(df2), "key")

# Force shuffle hash join
df1.join(df2.hint("shuffle_hash"), "key")

# Force sort merge join
df1.join(df2.hint("merge"), "key")
```

### Configuration

| Config | Default | Description |
|--------|---------|-------------|
| `spark.sql.autoBroadcastJoinThreshold` | 10MB | Max size for broadcast join |
| `spark.sql.join.preferSortMergeJoin` | true | Prefer SMJ over shuffle hash join |

## Performance Tuning Tips

### For Broadcast Joins
- Increase threshold if you have memory: `spark.sql.autoBroadcastJoinThreshold = "100MB"`
- Ensure broadcast table fits in executor memory + overhead

### For Shuffle Joins
- **Reduce Shuffle Partitions:** `spark.sql.shuffle.partitions` (default 200)
- **Handle Skew:** Use `spark.sql.adaptive.skewJoin.enabled = true` (AQE)
- **Pre-partition:** `df.repartition("join_key")` before join if joining multiple times

### For Sort Merge Joins
- Ensure adequate memory for sort: `spark.executor.memory`
- Consider `spark.sql.adaptive.enabled = true` for dynamic optimization

## Data Skew Handling

Skewed join keys cause straggler tasks. Solutions:

1. **Salting:** Add random prefix to skewed keys
2. **AQE Skew Join:** Automatically detects and splits skewed partitions
3. **Broadcast small side:** If one side has few distinct skewed keys

```python
# Enable AQE skew join handling
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.skewedPartitionFactor", "5")
spark.conf.set("spark.sql.adaptive.skewJoin.skewedPartitionThresholdInBytes", "256MB")
```

## Join Strategy Comparison

| Strategy | Best For | Shuffle? | Memory Needs |
|----------|----------|----------|--------------|
| Broadcast Hash Join | Small + Large table | No (small side) | Broadcast table in memory |
| Shuffle Hash Join | Medium tables, equi-join | Yes (both sides) | Hash table per partition |
| Sort Merge Join | Large tables, range joins | Yes (both sides) | Sort buffer per partition |
| Cross Join | Intentional Cartesian | No | Very high |

## Debugging Join Strategy

```python
# View physical plan
df.explain(mode="formatted")

# Look for join type in plan:
# * BroadcastHashJoin
# * ShuffleHashJoin
# * SortMergeJoin
# * CartesianProduct
```

---

*This document was reconstructed from general Spark knowledge since the original ChatGPT export failed to recover content.*