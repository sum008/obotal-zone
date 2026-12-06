---
type: study-topic
area: Data Engineering
topic: "PySpark: Shuffle Hash Join Size & Memory"
source_url: "https://chatgpt.com/share/68ac3afb-6050-800b-a17b-e67a4372a8f5"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Shuffle Hash Join Size & Memory Considerations

**Source:** https://chatgpt.com/share/68ac3afb-6050-800b-a17b-e67a4372a8f5

---

## Join Strategies in Spark

Spark supports three main join strategies:

| Strategy | Description | When Used |
|----------|-------------|-----------|
| **Broadcast Hash Join (BHJ)** | One side is small enough to broadcast to all executors | Small table ≤ broadcast threshold |
| **Shuffle Hash Join (SHJ)** | Both sides large but one fits in executor memory | Medium tables, hash-based join |
| **Sort-Merge Join (SMJ)** | Default for large tables when neither fits in memory | Large tables (GBs–TBs) |

---

## When Does Spark Use Shuffle Hash Join (SHJ)?

Spark chooses SHJ only if:
1. Neither side is small enough for broadcast
2. At least one side can fit into memory of a single executor
3. `spark.sql.join.preferSortMergeJoin` is set to `false` (default is `true` in Spark 2.x+, so SMJ is preferred)

---

## Approximate Dataset Size Ranges

| Join Type | Size Range | Notes |
|-----------|------------|-------|
| **Broadcast Hash Join** | ≤ 10 MB (default, configurable via `spark.sql.autoBroadcastJoinThreshold`) | One side must fit this threshold |
| **Shuffle Hash Join** | 10 MB → ~100s of MBs per partition side | Must fit in executor memory; safe range ≤ few hundred MBs per executor |
| **Sort-Merge Join** | GBs–TBs | Used when both sides too large for executor memory |

**Example:** If executor has 8 GB, keeping one side of the join under ~200–500 MB per partition is reasonable for SHJ.

---

## Configs That Affect SHJ

| Config | Default | Description |
|--------|---------|-------------|
| `spark.sql.autoBroadcastJoinThreshold` | 10 MB | Broadcast cutoff |
| `spark.sql.join.preferSortMergeJoin` | true | If true, Spark prefers SMJ over SHJ |
| `spark.sql.shuffle.partitions` | 200 | Controls partition count during shuffle |

---

## Memory Layout: Where Does the Hash Table Live?

### Spark Executor Memory Layout (per executor)

```
spark.executor.memory (e.g., 8G)
├── Unified Memory (spark.memory.fraction = 0.6 default) = 4.8G
│   ├── Execution Memory (min 50% = 2.4G)  ← SHJ hash table lives HERE
│   └── Storage Memory (min 50% = 2.4G)    ← Cached data, broadcast variables
└── Reserved Memory (0.4 × 8G = 3.2G)      ← JVM overhead, internal structures
```

### Key Distinction

| Join Type | Hash Table Location |
|-----------|---------------------|
| **Shuffle Hash Join** | **Execution Memory** (per task, freed after task) |
| **Broadcast Hash Join** | Broadcast variable in **Storage Memory**; Hash table in **Execution Memory** (per task) |

### SHJ Hash Table in Execution Memory

The build side (smaller dataset after shuffle) is read into memory and stored in a hash table. This hash table is allocated in **Execution Memory**, not storage memory. If execution memory is insufficient → spill to disk happens (performance degrades).

---

## Broadcast Hash Join (BHJ) Memory Flow

### Lifecycle

1. **Driver side**: Smaller dataset (build side) collected and serialized into broadcast variable
2. **Executor side - Storage Memory**: Broadcast variable cached as serialized byte array (shared across tasks)
3. **Task execution - Execution Memory**: Each task deserializes broadcast dataset into in-memory hash table
4. **After task completes**: Hash table freed; broadcast variable remains in storage memory

### Memory Footprint

| Component | Memory Region | Size (for 100 MB broadcast) |
|-----------|---------------|----------------------------|
| Serialized broadcast payload | Storage Memory | ~100 MB |
| Deserialized HashedRelation | Execution Memory | ~250 MB (2-3× serialized) |

**Per executor total**: ~350 MB (shared across tasks)

---

## Execution Memory: Shared Pool, Not Per-Core

### How It Works

- Execution memory is a **shared pool** at the executor level
- It is **NOT** pre-split per core
- Tasks dynamically borrow memory from the pool as needed
- If multiple tasks run concurrently, they compete for memory → Spark may force spills to disk

### Capacity Planning Estimate

For planning purposes only (not actual allocation):

```
per-task budget ≈ execution memory / cores per executor
```

**Example:**
- `spark.executor.memory = 8G`
- Unified memory = 4.8G
- Execution memory (min) = 2.4G
- **4 cores/executor** → ~600 MB per-task headroom
- **2 cores/executor** → ~1.2 GB per-task headroom

> **Key takeaway**: Execution memory is shared, not statically divided. But dividing by cores gives a realistic "worst-case" average per-task budget for capacity planning.

---

## Numerical Comparison: BHJ vs SHJ

### Assumptions
- 10 executors × 8 cores each
- `spark.executor.memory = 16 GB`
- Unified memory = 9.6 GB (60%)
- Execution memory (guaranteed) = 4.8 GB (50% of unified)

### A) Broadcast Hash Join (BHJ)
- **Broadcast side**: 100 MB (serialized)
- **Per executor footprint**:
  - Serialized broadcast: ~100 MB (storage)
  - Deserialized HashedRelation: ~250 MB (execution, shared)
  - **Total: ~350 MB per executor**
- **Cluster-wide**: 10 × 350 MB = 3.5 GB
- **Per-task overhead**: Minimal (hashed relation shared at executor level)

### B) Shuffle Hash Join (SHJ)
- **Build-side total**: 10 GB (serialized)
- **With 2000 shuffle partitions**:
  - Per partition: 5 MB serialized
  - Deserialized hash table: 12.5 MB (2.5×)
  - 8 tasks: ~100 MB execution memory
- **With 400 shuffle partitions**:
  - Per partition: 25 MB serialized
  - Deserialized hash table: 62.5 MB
  - 8 tasks: ~500 MB execution memory

### Quick Rules of Thumb

| Join Type | Memory Cost Scales With | Per-Task Cost |
|-----------|------------------------|---------------|
| **BHJ** | Number of executors | Very low (shared hashed relation) |
| **SHJ** | Cores × per-partition size | Per-partition size × 2-3× |

---

## Understanding Serialization Sizes

### Size Progression

| Stage | Size (for 100 MB Parquet) | Reason |
|-------|---------------------------|--------|
| **On disk (Parquet compressed)** | 100 MB | Compressed, columnar |
| **UnsafeRow in memory** | ~200-250 MB | Decompressed, binary row format |
| **Broadcast payload (serialized)** | ~200-250 MB | UnsafeRow already binary; serialization is near no-op |
| **HashedRelation in execution** | ~400-600 MB | Hash map overhead (pointers, alignment, buckets) |

### Why Serialized UnsafeRow ≈ In-Memory Size

**UnsafeRow** is already a compact binary layout (Tungsten):
- Fixed-length portion for primitives
- Variable-length portion for strings/arrays
- Nullability bits packed
- Contiguous byte array

**Serialization** for UnsafeRow:
- Just moves bytes into transportable stream
- Adds minimal metadata (array length, partition IDs)
- No compression or encoding transformation

> **Result**: Serialized size ≈ in-memory UnsafeRow size (not smaller, unlike Java object serialization)

---

## Practical Guidelines

### For SHJ to Work Well
1. Ensure build-side partitions fit in per-task execution memory headroom
2. Tune `spark.sql.shuffle.partitions` to control partition size
3. Consider reducing executor cores to increase per-task memory
4. Monitor for spills in Spark UI (GC time > 10-15% is a red flag)

### Config Tuning Example

```bash
# For SHJ-friendly setup
spark-submit \
  --conf spark.executor.memory=16g \
  --conf spark.executor.cores=4 \
  --conf spark.sql.shuffle.partitions=2000 \
  --conf spark.sql.join.preferSortMergeJoin=false \
  --conf spark.memory.fraction=0.6 \
  --conf spark.memory.storageFraction=0.4 \
  --conf spark.executor.extraJavaOptions="-XX:+UseG1GC -XX:MaxGCPauseMillis=200"
```

---

## Summary

| Aspect | Shuffle Hash Join | Broadcast Hash Join |
|--------|-------------------|---------------------|
| **Build side location** | Execution Memory (per task) | Execution Memory (per task, from Storage) |
| **Build side storage** | None (partitioned via shuffle) | Storage Memory (serialized, shared) |
| **Memory scales with** | Cores × partition size | Number of executors |
| **Best for** | Medium tables (100s MB - few GB) | Small tables (< 10-50 MB) |
| **Spill risk** | High if partitions large | Low if broadcast fits in storage |

---

## Monitoring Tips

1. **Spark UI** → Stages tab → Check for "Shuffle Spill (Memory)" and "Shuffle Spill (Disk)"
2. **GC Time** > 10-15% of task time → memory pressure
3. **Task metrics** → Shuffle Read/Write sizes
4. **GC logs** → Enable with `-Xloggc:/path/to/gc.log` for detailed analysis