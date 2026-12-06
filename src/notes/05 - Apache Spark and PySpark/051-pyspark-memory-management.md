---
type: study-topic
area: Data Engineering
topic: "PySpark: Memory Management"
source_url: "https://chatgpt.com/share/68834ab8-8e0c-800b-8174-56e190c3f5cd"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Memory Management

**Source:** https://chatgpt.com/share/68834ab8-8e0c-800b-8174-56e190c3f5cd

---

## Spark Memory Architecture Overview

As of Spark 1.6+, Spark uses a **Unified Memory Management** model (default from 1.6 onward), replacing the earlier legacy model.

Memory is divided into:

### 1. JVM Heap Memory

This is the memory allocated by the JVM when a Spark executor starts (controlled by `spark.executor.memory`).

```
Total = spark.executor.memory
```

### 2. Reserved Memory (fixed)

A small chunk of memory is reserved for Spark's internal usage.

- Used for internal metadata, safety buffers, etc.
- Not configurable
- Default: 300 MB (`spark.memory.fraction` doesn't apply here)

```
Reserved = 300 MB (approx)
```

---

## Remaining Heap Memory Breakdown

After reserved memory is subtracted, the rest of the memory is split as:

```
Usable Memory = spark.executor.memory - reservedMemory
```

Then Spark splits it into:
- **Execution Memory** (for shuffle, joins, sorts)
- **Storage Memory** (for caching/persisting RDDs)

Controlled by:
- ✅ `spark.memory.fraction` (default: 0.6)

So:
```
Unified Memory = spark.executor.memory - reservedMemory
               ≈ 0.6 * usable memory
```

The rest (≈ 0.4) is left for user data structures, Python overheads, broadcast variables, etc.

### Breakdown Inside Unified Memory

The 60% is split into:

**a. Storage Memory**
- Used to cache/persist RDDs, DataFrames, broadcast variables.

**b. Execution Memory**
- Used for intermediate computation, shuffle, sort, join, aggregation, etc.

**Important**: Storage and Execution share memory. If one needs more, it can evict the other if needed.

This is controlled by:
- ✅ `spark.memory.storageFraction` (default: 0.5)

So:
```
Storage memory ≈ 0.3 * usable memory
Execution memory ≈ 0.3 * usable memory
```

But remember:
- Execution can borrow from Storage (by evicting cached blocks)
- Storage cannot borrow from Execution (unless there's idle memory)

### Visual Breakdown (with defaults)

Assume `spark.executor.memory = 10 GB`:

| Component | Size |
|-----------|------|
| Reserved Memory | 300 MB |
| Usable Memory | 10 GB - 300 MB = 9.7 GB |
| Unified Memory | 0.6 * 9.7 GB ≈ 5.82 GB |
| Execution Memory | ≈ 2.91 GB |
| Storage Memory | ≈ 2.91 GB |
| Remaining 40% | ≈ 3.88 GB (user data, overheads) |

### Key Parameters Summary

| Config Key | Default | Description |
|------------|---------|-------------|
| `spark.executor.memory` | user set | Total heap memory for executor |
| `spark.memory.fraction` | 0.6 | Fraction of usable heap for storage + execution |
| `spark.memory.storageFraction` | 0.5 | Fraction of memory.fraction for storage |
| `spark.memory.offHeap.enabled` | false | Enable off-heap memory (used with Tungsten) |
| `spark.memory.offHeap.size` | 0 | Amount of off-heap memory (if enabled) |

---

## Additional Memory Areas

### 1. Off-Heap Memory
- Controlled by `spark.memory.offHeap.*`
- Used for things like Tungsten (Project Tungsten optimizations), native memory buffers
- Helps reduce GC pressure

### 2. User Memory
- Leftover 40% of heap memory
- For: Internal metadata, Broadcast variables, User code variables, Python overhead (if using PySpark)

### 3. Overhead Memory
- Extra memory given to container (YARN/K8s)
- Controlled via: `spark.executor.memoryOverhead` (default: `max(384MB, 0.1 * executorMemory)`)
- Used for: Off-heap memory, JVM overhead, Native libs (e.g., Python, R)

---

## Pro Tips for Tuning

- Cache only when needed — caching eats into storage memory and can evict data under pressure.
- Monitor GC — if high, consider off-heap tuning or reducing `spark.memory.fraction`
- Use `spark.executor.memoryOverhead` wisely in YARN/containers to avoid OOM
- Tune `spark.memory.fraction` only if you know what you're doing — defaults are optimized for most cases
- Avoid large broadcast variables unless truly necessary

---

## Diagnostic Tools

- Spark UI → Executors tab → Memory metrics for live stats
- GC logs and memory usage in logs
- Use `--conf spark.eventLog.enabled=true` and Spark History Server for post-run analysis

---

## Deep Dive: Storage Memory and Execution Memory

### Unified Memory Model Recap (Spark 1.6+)

Within the executor heap memory (after reserved and user memory are removed), the remaining memory is shared between:

| Section | Purpose |
|---------|---------|
| Execution Memory | Temporary memory for computations like shuffle, sort, aggregation, joins |
| Storage Memory | Caching/persisting RDDs or DataFrames, broadcast variables |

These two share memory dynamically under the Unified Memory Management system.

### 1. Execution Memory (EM)

**Purpose:**
Used during runtime computations such as:
- Shuffle operations (e.g., `reduceByKey`, `join`)
- Sorting
- Aggregations (e.g., `groupByKey`)
- Hash joins
- Window functions

**Key Properties:**
- Short-lived — memory is freed immediately after the task finishes.
- Task-scoped — tied to the running task (not global like cache).
- Not spilled to disk easily unless forced (e.g., sort spilling).
- Requests memory from the shared pool.
- If there's not enough space, it tries to evict blocks from storage memory.

**Eviction Behavior:**
Execution memory can evict storage blocks if:
- They are not being used by other tasks
- They are not marked as "unspillable" (like broadcast vars)

This makes execution memory a higher priority consumer.

### 2. Storage Memory (SM)

**Purpose:**
Used to store:
- Cached RDDs/DataFrames (`persist()` or `cache()`)
- Broadcast variables
- Unrolled blocks (e.g., when a block is deserialized before caching)

**Key Properties:**
- Long-lived — persists across tasks, stages.
- Evictable — blocks can be dropped when memory is needed.
- Spark stores them in memory only if there's enough free storage memory.
- Can be spilled to disk (especially for disk-persisted RDDs).

**Eviction Policy:**
- LRU (Least Recently Used)
- When memory is needed (by execution or new cache), older or unused blocks are evicted.
- If cached with `MEMORY_ONLY`, and evicted — it's recomputed later.
- If cached with `MEMORY_AND_DISK`, and evicted — it's read from disk next time.

### Storage vs Execution – Memory Priority

| Feature | Execution Memory | Storage Memory |
|---------|------------------|----------------|
| Lifespan | Short (per task) | Long (across stages) |
| Can evict others | ✅ Yes (evicts storage blocks) | ❌ No (can't evict execution) |
| Eviction behavior | Triggers storage block eviction | Evicts own LRU blocks only |
| Spills to disk | Sometimes (e.g., sort spill) | Yes, if persisted with disk |
| Can grow dynamically | ✅ Yes (by taking from storage) | ❌ No (unless free memory) |

> **Execution memory always wins during a conflict.**

### How Does Spark Decide Who Gets Memory?

Memory Region is initially split:
```
spark.memory.fraction = 0.6
spark.memory.storageFraction = 0.5
```

| Region | Initial share of usable executor memory |
|--------|----------------------------------------:|
| Execution | ~30% |
| Storage | ~30% |

But if Storage is unused, Execution can consume up to 60%. If Execution needs more and Storage is full, it will evict storage blocks.

#### Example

Let's say you have:
- `spark.executor.memory = 10 GB`
- Reserved memory = 300 MB
- Usable = 9.7 GB
- Unified pool = 0.6 * 9.7 GB = 5.82 GB

Then:
- Execution Memory = 2.91 GB (initial)
- Storage Memory = 2.91 GB (initial)

Now suppose a large shuffle needs 4 GB:
- It will take 1.09 GB from storage, evicting LRU blocks

### Important Behaviors to Remember

| Behavior | Description |
|----------|-------------|
| `MEMORY_ONLY` | Will store in storage memory. If not enough space, will recompute when needed. |
| `MEMORY_AND_DISK` | Will spill to disk if there's not enough memory. |
| Broadcasts | Stored in storage memory, marked unspillable (usually not evicted). |
| `unpersist()` | Frees storage memory manually. |
| Storage can't push execution | If storage is full and execution needs space, storage is evicted — but not vice versa. |
| Task-local memory | Execution memory is released after task completes, not before. |

### Tuning Tips

- Avoid unnecessary caching — cache only when reused.
- Use `MEMORY_AND_DISK_SER` instead of `MEMORY_ONLY` for serialized memory savings.
- Monitor memory metrics in Spark UI: Executors → Storage → Memory Used.
- Use `unpersist()` manually after you're done with caching.
- If you're facing OOM during shuffle/sort, increase `spark.memory.fraction`.
- Tune `spark.executor.memoryOverhead` to avoid YARN container kills.

---

## Where Does memoryOverhead Fit In?

### Context

You already understand that `spark.executor.memory` is used for JVM heap (which is divided into execution, storage, and user memory). But that's not the full picture.

Let's complete the picture with memory overhead:

### 1. Total Container Memory = spark.executor.memory + spark.executor.memoryOverhead

When you submit a Spark job (on YARN, Kubernetes, or standalone), each executor runs inside a container.

Each executor is allocated:
- `spark.executor.memory` → JVM heap memory (used for execution/storage/user/reserved memory)
- `spark.executor.memoryOverhead` → off-heap/native memory (not part of the JVM heap)

So if you set:
```
spark.executor.memory = 10g
spark.executor.memoryOverhead = 2g
```

Then the total memory requested from the cluster manager for each executor container is 12g.

### 2. What is memoryOverhead Used For?

Memory overhead covers non-heap memory needed for:
- Off-heap memory used by Spark itself (e.g., Tungsten, shuffle buffers)
- Native code memory (e.g., for Python processes in PySpark, R processes in SparkR)
- Native memory used by libraries like Arrow, BLAS, NumPy, Pandas
- Serialization buffers
- Memory used by C/C++/JNI (e.g., compression codecs, Parquet/ORC native libs)
- Python worker memory in PySpark

In short: **Any memory used outside the JVM heap.**

> PySpark in particular uses more memoryOverhead due to the Python daemon that runs alongside each task.

> **Important**: memoryOverhead is not used for cached RDDs or execution memory. Those sit inside the JVM heap (i.e., `spark.executor.memory`).

### 3. Default Value

If not explicitly set, Spark uses:
```
spark.executor.memoryOverhead = max(384MB, 0.10 × spark.executor.memory)
```

So with:
```
spark.executor.memory = 4g → Overhead = max(384MB, 0.4g) = 0.4g
Total container = 4.4g
```

### 4. JVM vs Off-Heap Boundary

Let's put it together with a labeled breakdown:

Example: `spark.executor.memory = 10g`, `spark.executor.memoryOverhead = 2g`

Container size = 12g

Inside container:
- **10g JVM Heap** → used for:
  - Execution Memory (shuffle, join)
  - Storage Memory (cache)
  - Reserved Memory
  - User Memory
- **2g memoryOverhead** → used for:
  - Off-heap execution memory (e.g., Tungsten sort buffer)
  - Python daemon memory (if PySpark)
  - Native code memory
  - Arrow / BLAS memory
  - Serialization buffers

### 5. Common Mistake: Ignoring memoryOverhead Causes Container OOM

If your tasks involve:
- PySpark (Python memory)
- Large broadcast joins
- Arrow UDFs
- Complex off-heap operations

Then the default overhead (10%) may not be enough and cause container crashes, even if `spark.executor.memory` seems sufficient.

**Fix**: Set `spark.executor.memoryOverhead` to 20–30% for PySpark jobs, e.g.:
```
spark.executor.memoryOverhead = 2g
```

### 6. Tuning Strategy

Here's how you should approach tuning:
- `spark.executor.memory` = max heap space you want for Spark core operations (shuffle, cache)
- `spark.executor.memoryOverhead` = add 10–30% of executor.memory, especially if:
  - Using PySpark
  - Using many UDFs / vectorized UDFs
  - Reading data via Arrow or native libs

Always ensure:
```
executor.memory + executor.memoryOverhead ≤ total container size allowed by cluster manager (YARN or K8s).
```

### Final Visual (Summary)

| Type of Memory | Description | Config |
|----------------|-------------|--------|
| `spark.executor.memory` | JVM Heap: used for execution + storage memory | `spark.executor.memory` |
| Reserved Memory | Fixed 300MB inside executor.heap for internal Spark use | (not configurable) |
| Execution Memory | Shuffle, join, sort computations | share of heap (via memory.fraction) |
| Storage Memory | Caching RDDs/DataFrames, broadcast | share of heap (via memory.fraction & storageFraction) |
| User Memory | Broadcasts, metadata, user code variables | rest of JVM heap (~40%) |
| `spark.executor.memoryOverhead` | Off-heap memory: Arrow, PySpark daemons, native libs | `spark.executor.memoryOverhead` |

---

## Off-Heap Memory: Usage and Configuration

### What Is Off-Heap Memory in Spark?

Off-heap memory is memory allocated outside the JVM heap (i.e., not managed by the JVM's garbage collector). Spark introduced off-heap memory as part of Project Tungsten to:

- Reduce GC overhead
- Improve memory efficiency
- Enable use of native memory for storage and computation

It is used primarily for:
- Serialized cache storage (if off-heap enabled)
- Unsafe operations (native pointers, byte buffers)
- Shuffle spill buffers
- External sort memory
- Arrow memory
- Python process buffers

### 1. Enabling Off-Heap Memory in Spark

To use Spark-managed off-heap memory explicitly, you need to:

```bash
spark.memory.offHeap.enabled = true
spark.memory.offHeap.size = 512m  # or more, depending on workload
```

This off-heap region is then available for storage and execution operations that Spark explicitly manages.

> **Note**: If `offHeap.enabled = false`, Spark can still use off-heap memory (e.g., for Python, Arrow, or native libraries), but it won't use the Spark-managed memory pool for caching.

### 2. How Spark Uses Off-Heap Memory

| Usage | Description |
|-------|-------------|
| Storage of serialized data | With `MEMORY_AND_DISK_SER` or `MEMORY_ONLY_SER` with offHeap enabled |
| Tungsten Unsafe Row format | Spark stores rows in compact, pointer-based format |
| Shuffle and spill buffers | Native memory buffers used during shuffle, external sort |
| Broadcast variable buffers | Sometimes stored in off-heap region to reduce GC impact |
| Arrow buffers (PySpark vectorized UDFs) | Allocated natively (outside JVM) |
| Python Daemon | Python worker processes memory is native and counted against memoryOverhead |

So, off-heap memory is used both:
- Explicitly by Spark (via `spark.memory.offHeap.size`)
- Implicitly by native libraries or executors (counted in memoryOverhead)

### 3. Breakdown of Spark Memory with Off-Heap

If you set:
```
spark.executor.memory = 8g
spark.memory.offHeap.enabled = true
spark.memory.offHeap.size = 1g
spark.executor.memoryOverhead = 2g (includes off-heap and Python memory)
```

Then:

| Memory Component | Size |
|------------------|------|
| JVM heap (on-heap) | 8 GB |
| Spark off-heap pool | 1 GB |
| Other overhead (native) | 1 GB |
| Total container memory | 11 GB |

> **Note**: The 1 GB of `spark.memory.offHeap.size` is reserved and managed by Spark's MemoryManager.
> The remaining 1 GB of memoryOverhead is still needed for other native or external allocations.

### 4. When to Use Off-Heap Memory?

Enable and tune off-heap memory if:
- ✅ You are caching data in serialized format (e.g., `MEMORY_ONLY_SER`) and want to avoid GC
- ✅ Your workload includes large shuffles, spills, or sort-heavy computations
- ✅ You are using a lot of Arrow UDFs or vectorized operations
- ✅ You want to tightly control memory usage and reduce GC pause times

### 5. Quick Tip for Verification

In the Spark UI → Executors tab:
- Look for memory used vs. memory overhead
- Off-heap memory used will show up if enabled
- Can also see usage in logs if logging at DEBUG level under `org.apache.spark.memory`

### Summary Table

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spark.memory.offHeap.enabled` | false | Enables Spark-managed off-heap memory |
| `spark.memory.offHeap.size` | 0 | Size of Spark-managed off-heap pool |
| `spark.executor.memoryOverhead` | max(384m, 10% of executor.memory) | Total container memory minus heap memory. Covers off-heap, Python, etc |

> **⚠️ Off-heap memory (`spark.memory.offHeap.size`) must be included within `spark.executor.memoryOverhead` — or your container might OOM.**

---

## Difference Between offHeap and memoryOverhead

### High-Level Summary

| Aspect | `spark.memory.offHeap` | `spark.executor.memoryOverhead` |
|--------|------------------------|----------------------------------|
| 🧠 Purpose | Spark-managed off-heap memory pool | General purpose native memory for overhead |
| 🧰 Usage Scope | Storage & computation memory pool | Everything not in JVM heap (e.g. PySpark, Arrow, native libs) |
| 🧭 Requires Explicit Enabling | Yes (set `spark.memory.offHeap.enabled = true`) | No (automatically used by JVM/native layers) |
| 🧩 Part of Spark Memory Manager | Yes (integrated into Spark memory pool) | No — separate from JVM & Spark memory pools |
| ⚙️ Config Key | `spark.memory.offHeap.size` | `spark.executor.memoryOverhead` |
| 🗑️ Managed by Spark GC? | No (but used explicitly by Spark) | No (used by native libs or processes) |
| 🧪 Typical Users | Tungsten (UnsafeRow), serialized RDD cache | Python/R processes, Arrow, compression codecs |

### 1. spark.memory.offHeap (Explicit Spark-managed off-heap memory)

**What it is:**
This is memory allocated outside the JVM but managed by Spark's MemoryManager.

Used by Spark for storing serialized RDDs/DataFrames, shuffle buffers, UnsafeRow, Tungsten cache.

You must explicitly enable and size it:
```
spark.memory.offHeap.enabled = true
spark.memory.offHeap.size = 1g
```

**How it works:**
- Once enabled, Spark creates a fixed-sized memory pool of off-heap memory.
- Caching with `MEMORY_ONLY_SER`, `MEMORY_AND_DISK_SER` may use this pool.
- It reduces GC overhead because this memory is not collected by JVM garbage collector.

**Notes:**
- Must be part of total container memory.
- You still need enough `spark.executor.memoryOverhead` to accommodate this.

### 2. spark.executor.memoryOverhead (General container native memory)

**What it is:**
This is additional memory allocated to the executor's container — beyond the JVM heap — to support:
- Off-heap memory
- Python worker processes (PySpark)
- Arrow buffers
- Native libraries (BLAS, LAPACK, ORC/Parquet)
- Java serialization buffers
- Compression codecs

**How it works:**
- Automatically used by the system, JVM, and external processes.
- Default value: `spark.executor.memoryOverhead = max(384 MB, 0.10 × spark.executor.memory)`
- Spark doesn't manage it directly like offHeap memory; it just reserves this space when requesting resources from YARN/K8s.

**Relation to offHeap:**
If you set `spark.memory.offHeap.size = 1g`, you must make sure `spark.executor.memoryOverhead` is at least that much (e.g., ≥ 1g), or else the container may OOM.

Think of `spark.executor.memoryOverhead` as the envelope that must fit all off-heap and native allocations (including offHeap, Python, Arrow).

### Container Memory Layout Example

Assume:
```
spark.executor.memory = 8g
spark.executor.memoryOverhead = 2g
spark.memory.offHeap.enabled = true
spark.memory.offHeap.size = 1g
```

Then:
- Total container memory = 10g
- JVM heap = 8g
- Spark-managed off-heap memory pool = 1g
- Remaining memory in overhead (e.g., for Python, Arrow, etc.) = 1g

### Best Practices

If using offHeap memory:
- Enable it explicitly
- Increase memoryOverhead accordingly (≥ offHeap.size)
- For PySpark jobs, increase memoryOverhead by 20–30% of executor memory.
- memoryOverhead is required whether or not offHeap is enabled — because native memory and external processes always exist.

### Final Mental Model

Think of memoryOverhead as a container for "everything that isn't on the JVM heap," and `spark.memory.offHeap` as one of the residents inside that container, but one you explicitly configure and Spark manages directly.

---

## Complete List: What Uses offHeap vs memoryOverhead

### Two Key Concepts

| Memory Type | Managed By | Configured Using | Purpose |
|-------------|------------|------------------|---------|
| `spark.memory.offHeap` | Spark MemoryManager | `spark.memory.offHeap.enabled & size` | Explicitly reserved native memory for Spark storage/computation |
| `spark.executor.memoryOverhead` | Cluster container | `spark.executor.memoryOverhead` | Total container memory used outside JVM heap |

> **Note**: Everything that uses `spark.memory.offHeap` also consumes from `spark.executor.memoryOverhead` — but not everything using memoryOverhead uses offHeap.

### Detailed Categorization

| Component or Feature | Uses Off-Heap Memory? | Uses memoryOverhead? | Explanation |
|----------------------|----------------------|---------------------|-------------|
| 1. Serialized RDD/DataFrame Cache (`MEMORY_ONLY_SER`) | ✅ Yes (if offHeap enabled) | ✅ Yes | Spark stores cached data in off-heap pool to reduce GC |
| 2. Tungsten UnsafeRow format | ✅ Yes | ✅ Yes | Spark encodes rows in compact binary format in off-heap memory |
| 3. Shuffle sort/spill buffers | ✅ Sometimes | ✅ Yes | Spark may use off-heap native memory during sort/shuffle |
| 4. External Sort memory buffers | ✅ Sometimes | ✅ Yes | Off-heap buffers for intermediate stages |
| 5. Broadcast variable buffers (esp. serialized) | ✅ Optional | ✅ Yes | Broadcasts may use off-heap if Spark deems it efficient |
| 6. Arrow memory (PySpark vectorized UDFs) | ❌ Not from Spark's offHeap pool | ✅ Yes (native memory) | Uses native memory via Apache Arrow, not Spark's internal offHeap pool |
| 7. Python worker memory (PySpark subprocesses) | ❌ No | ✅ Yes (often large) | Entire Python processes live outside JVM heap |
| 8. R worker memory (SparkR) | ❌ No | ✅ Yes | Same as PySpark, but for R |
| 9. Java serialization/deserialization buffers | ❌ No | ✅ Yes | Used for object serialization — native heap, not JVM |
| 10. Compression codecs (e.g., Snappy, ZSTD, LZ4) | ❌ No | ✅ Yes | Native memory used by compression libraries |
| 11. BLAS/LAPACK (e.g., Matrix operations, MLlib) | ❌ No | ✅ Yes | Native memory for heavy matrix computations |
| 12. ORC/Parquet native readers | ❌ No | ✅ Yes | Native memory used in columnar format reading |
| 13. JVM direct byte buffers (e.g., DirectByteBuffer) | ✅ Yes (technically off-heap) | ✅ Yes | Not Spark-managed offHeap, but contributes to overhead |
| 14. RocksDB / custom native libs in UDFs | ❌ No (not in Spark pool) | ✅ Yes | Any external JNI/C++ lib needs overhead memory |

### Visual Summary

```
                    ┌──────────────────────────────────────────────┐
                    │           Total Container Memory              │
                    │ (executor.memory + executor.memoryOverhead)  │
                    └──────────────────────────────────────────────┘
                                    │
┌────────────────────────────────────────────────────────────────────────┐
│ JVM Heap (spark.executor.memory)                                      │
│ ├─ Execution Memory (shuffles, joins, sort)                           │
│ ├─ Storage Memory (cached RDDs/DataFrames - in JVM heap)             │
│ └─ User + Reserved Memory                                             │
└────────────────────────────────────────────────────────────────────────┘
                                    │
┌────────────────────────────────────────────────────────────────────────┐
│ Overhead Memory (spark.executor.memoryOverhead)                       │
│ ├─ Spark-managed OffHeap (spark.memory.offHeap.size)                 │ ← configurable
│ │   ├─ Serialized cache (MEMORY_ONLY_SER)                             │
│ │   └─ Tungsten UnsafeRows                                            │
│ ├─ Python Worker (PySpark subprocess)                                 │
│ ├─ Arrow Memory Buffers                                               │
│ ├─ Native compression libs (Snappy, ZSTD)                             │
│ ├─ BLAS/LAPACK for matrix ops                                         │
│ └─ Custom UDF libraries / Parquet readers                             │
└────────────────────────────────────────────────────────────────────────┘
```

### Quick Decision Table

| Use Case | Enable OffHeap? | Increase memoryOverhead? |
|----------|-----------------|--------------------------|
| Using `MEMORY_AND_DISK_SER` / SER cache | ✅ Yes | ✅ Yes |
| Using PySpark with heavy data | ❌ Optional | ✅ Absolutely |
| Vectorized UDFs with Arrow | ❌ Not needed | ✅ Yes |
| MLlib with large matrix ops | ❌ | ✅ Yes |
| Shuffle-heavy workload (joins/sorts) | ✅ Recommended | ✅ Yes |

### Final Notes

- `spark.memory.offHeap.size` is just one consumer of memoryOverhead.
- memoryOverhead is the outer envelope and must be large enough to accommodate:
  - All offHeap memory
  - Python/R/Arrow/native memory
- Always make sure: `spark.executor.memoryOverhead ≥ spark.memory.offHeap.size + native/native-library usage`