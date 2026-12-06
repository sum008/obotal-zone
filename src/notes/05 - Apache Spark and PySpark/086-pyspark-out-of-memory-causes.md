---
type: study-topic
area: Data Engineering
topic: "PySpark: Out of Memory Causes"
source_url: "https://chatgpt.com/share/68e52c6b-79d8-800b-ba36-c44d7578899b"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Out of Memory Causes

**Source:** https://chatgpt.com/share/68e52c6b-79d8-800b-ba36-c44d7578899b

---

## When Do You Get OutOfMemoryError in PySpark?

OutOfMemoryError (OOM) occurs when Spark's driver or executor process runs out of Java heap space or off-heap memory.

| Type | Memory Area | Common Error Message |
|------|-------------|---------------------|
| Driver memory | JVM heap of driver | `java.lang.OutOfMemoryError: Java heap space` |
| Executor memory | JVM heap of executor | `java.lang.OutOfMemoryError: Java heap space` |
| Off-heap memory | Tungsten (unsafe) memory | `ExecutorLostFailure... Container killed by YARN for exceeding memory limits` |
| Python process | Py4J / worker memory | Python worker failed to connect back or `MemoryError` |

---

## Root Causes by Category

### 1. Data Skew (Uneven Partition Sizes)

**What happens:** Some partitions are very large compared to others (e.g., due to joins on skewed keys).

**Effect:** One executor gets a huge partition → loads massive amount into memory → OOM.

```python
df1.join(df2, "customer_id")  # if one customer_id has millions of rows
```

**Fixes:**
- Detect skew: `df.rdd.glom().map(len).collect()`
- Use salting on skewed keys
- Use broadcast joins when one side is small

---

### 2. Improper Partitioning / Shuffle Explosion

**What happens:** Wide transformation (join, groupBy, reduceByKey) causes massive shuffle data.

**Effect:** Each executor must hold shuffle data for many keys → memory pressure.

**Fixes:**
- Tune shuffle partitions: `spark.sql.shuffle.partitions`
- Use map-side pre-aggregation (reduceByKey, combineByKey)
- Avoid unnecessary `repartition()` or `coalesce()` calls

---

### 3. Collecting or Converting Large Data to Driver

**What happens:** Using `collect()`, `toPandas()`, or `count()` on huge datasets.

**Effect:** Driver tries to pull all data → OOM on driver.

```python
df.collect()      # pulls all data to driver
df.toPandas()     # converts to pandas on driver
```

**Fixes:**
- Avoid `collect` unless data is very small
- Use `limit()`, write to storage, or sample small subsets
- Use `df.show(truncate=False)` only with limited `numRows`

---

### 4. Caching / Persistence of Large DataFrames

**What happens:** You cache large DataFrames without enough memory.

**Effect:** Cache spills to disk or fails with OOM.

**Fixes:**
- Use `.unpersist()` when done
- Cache only if reused multiple times
- Prefer `MEMORY_AND_DISK` over `MEMORY_ONLY`

---

### 5. Improper Executor Memory Configuration

**What happens:** Not enough memory assigned per executor.

```bash
--executor-memory 2G  # too small for large datasets
```

**Fixes:**
- Increase memory: `--executor-memory 8G`
- Tune related configs:
  - `spark.executor.memoryOverhead` (default 10%)
  - `spark.memory.fraction` (default 0.6)
  - `spark.memory.storageFraction` (default 0.5)

---

### 6. Exploding Data During Transformations

**What happens:** Certain transformations blow up data size unexpectedly.
- `explode()`
- `crossJoin()`
- `flatMap()` without control

**Fixes:**
- Always estimate output data size
- Avoid full Cartesian joins
- Repartition before `explode` if necessary

---

### 7. Python UDFs or Pandas UDFs Holding Large Data

**What happens:** Python worker process (outside JVM) tries to hold large data in memory.

**Error:** `MemoryError` or "Worker died unexpectedly"

**Fixes:**
- Avoid row-wise UDFs; use native Spark SQL functions
- Use vectorized Pandas UDFs carefully with partition control
- Control batch size:

```python
spark.conf.set("spark.sql.execution.arrow.maxRecordsPerBatch", 5000)
```

---

### 8. Unbounded Aggregations (No Reduce)

**What happens:** `groupBy()` on high-cardinality keys creates large hashmaps in memory.

**Effect:** Executor tries to keep millions of groups → OOM.

**Fixes:**
- Pre-aggregate before shuffle (reduceByKey)
- Repartition by key before groupBy
- Avoid grouping on columns with huge distinct count

---

### 9. Driver Memory Too Low

**What happens:** Driver needs to track large metadata (large job DAGs, broadcast data, large collects).

**Fixes:**
- Increase driver memory:
```bash
--driver-memory 8G
```
- Avoid excessive broadcast variables
- Use `spark.sql.autoBroadcastJoinThreshold` carefully

---

### 10. Shuffle Spill to Disk Not Enabled or Limited

**What happens:** Executors cannot spill intermediate data when memory is full.

**Fixes:**
- Keep shuffle service enabled
- Ensure `spark.local.dir` points to fast disks
- Enable Tungsten spill:
```python
spark.conf.set("spark.shuffle.spill", True)
```

---

## Memory Management Internals (For Interviews)

Spark divides executor memory roughly like this:

```
+----------------------------------+
| Executor Memory (e.g., 8G)       |
|----------------------------------|
| Reserved (300MB)                 |
|----------------------------------|
| User Memory (40%)                |  -> user data, RDDs, broadcast, accumulators
|----------------------------------|
| Spark Memory (60%)               |
|   - Execution Memory (50%)       |  -> joins, aggregations, shuffles
|   - Storage Memory (50%)         |  -> caching, persistence
+----------------------------------+
```

- If storage grows beyond its limit → Spark evicts cached blocks to make space
- If execution grows beyond its limit → **OOM**

---

## Summary Table

| Cause | Affects | Typical Fix |
|-------|---------|-------------|
| Data skew | Executor | Salt keys, broadcast small table |
| Large collect | Driver | Avoid `collect()`, use `write()` |
| Improper partitioning | Executor | Tune shuffle partitions |
| Cache misuse | Executor | Unpersist unused caches |
| Small executor memory | Executor | Increase executor memory |
| UDF overuse | Python Worker | Replace with native functions |
| GroupBy explosion | Executor | Pre-aggregate, repartition |
| Huge broadcast variable | Driver/Executor | Disable broadcast or increase threshold |

---

## Debugging OOM Errors

1. **Spark UI** → Stages tab → Check task memory metrics, GC time
2. **Executor logs** → Look for `OutOfMemoryError` stack traces
3. **Driver logs** → Check if OOM on driver
4. **YARN/Container logs** → Check if container killed for exceeding memory
5. **GC logs** → Enable with `-Xloggc:/path/to/gc.log` for detailed analysis