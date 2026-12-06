---
type: study-topic
area: Data Engineering
topic: "PySpark: GC Tuning"
source_url: "https://chatgpt.com/share/6883c48e-0874-800b-a90f-6c98474cc8eb"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: GC Tuning

**Source:** https://chatgpt.com/share/6883c48e-0874-800b-a90f-6c98474cc8eb

---

## 1. Why GC Tuning Matters in Spark

Garbage Collection (GC) becomes a major bottleneck in Spark when:

- Processing large datasets (hundreds of GB to TBs)
- Executors are under memory pressure
- Creating many intermediate objects (joins, shuffles, caching)
- Skewed or wide DataFrames causing large heap allocations

**Even if code works with 10GB data, it can crash/hang with 1TB due to:**
- OOM (OutOfMemoryError)
- Excessive GC time (> 50% of time spent in GC)
- Long GC pauses (Full GC)
- Frequent spilling due to improper memory handling

---

## 2. Common GC-Related Problems

| Problem | Symptom | GC Tuning Role |
|---------|---------|----------------|
| OOM Errors | "GC overhead limit exceeded" or "Java heap space" | Increase memory or tweak GC |
| Long Job Time | Task durations keep increasing | Reduce GC pause times |
| Task Failures | Executors die randomly | Configure executor memory and GC |

---

## 3. G1GC (Garbage First Garbage Collector)

### Why Use G1GC?
- Optimized for large heaps (multi-GB to TB scale)
- Splits heap into regions and works incrementally
- Targets low pause times (default: 200ms)
- Better suited for Spark workloads than older collectors like CMS

### How G1GC Works
1. Divides heap into regions (not contiguous like CMS)
2. Performs incremental collection: collects some regions instead of whole heap
3. Maintains a priority queue of regions based on garbage-to-live ratio
4. Collects "garbage-first" — regions with most reclaimable space
5. Uses concurrent threads to minimize pause time

---

## 4. Important GC Tuning Parameters

### Spark Submit Level Configuration

```bash
spark-submit \
--conf spark.executor.memory=8g \
--conf spark.executor.memoryOverhead=2g \
--conf spark.executor.extraJavaOptions="-XX:+UseG1GC -XX:InitiatingHeapOccupancyPercent=35 -XX:+ParallelRefProcEnabled -XX:+UnlockExperimentalVMOptions -XX:MaxGCPauseMillis=200 -XX:+UseStringDeduplication"
```

### Key JVM GC Parameters

| Parameter | Default | Description |
|-----------|---------|-------------|
| `-XX:+UseG1GC` | Off | Enables G1 Garbage Collector |
| `-XX:MaxGCPauseMillis=200` | 200ms | Target max GC pause |
| `-XX:InitiatingHeapOccupancyPercent=35` | 45% | When to trigger concurrent GC cycle |
| `-XX:+ParallelRefProcEnabled` | Off | Speeds up reference cleanup |
| `-XX:+UseStringDeduplication` | Off | Deduplicates strings (helpful with lots of strings) |
| `-XX:+HeapDumpOnOutOfMemoryError` | Off | Dumps heap when OOM happens |
| `-Xloggc:<file>` | Off | Logs GC activity for analysis |

### Detailed Parameter Explanations

| Parameter | Tuning Guidance |
|-----------|-----------------|
| `-XX:+UseG1GC` | Always use for big data apps |
| `-XX:MaxGCPauseMillis` | Lower for latency (e.g., 100ms), higher for throughput (e.g., 500ms). Too low = more frequent GC, higher CPU |
| `-XX:InitiatingHeapOccupancyPercent` | Lower (30-35) for earlier GC trigger, avoiding Full GCs. Higher = GC kicks in late, risk of OOM |
| `-XX:+ParallelRefProcEnabled` | Reduces pause by parallel cleanup of references. Good for Spark with high object churn |
| `-XX:+UseStringDeduplication` | Saves heap with string-heavy workloads. Slight CPU overhead but often worth it |
| `-Xloggc:/path/to/log` | Always enable for production debugging. Analyze with GCViewer, GCEasy.io |

---

## 5. Spark-Specific Memory Parameters (Linked with GC)

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spark.executor.memory` | - | JVM heap memory per executor. Too small = frequent GC. Too large = long GC pauses |
| `spark.executor.memoryOverhead` | - | Memory outside JVM heap (PySpark, shuffle buffers). Higher for PySpark/UDFs |
| `spark.memory.fraction` | 0.6 | Fraction of heap for execution (shuffle, join, sort). Higher = more compute memory, less cache |
| `spark.memory.storageFraction` | 0.5 | Fraction of execution memory for storage (cache, broadcast). Increase if caching large DataFrames |

---

## 6. Real-World Scenarios Where GC Tuning Helps

### Scenario 1: Job runs fine on 10GB, fails on 1TB
**Why:** More data → more shuffle → more memory → more GC pressure → OOM
**Fix:**
- Increase `executor.memory` and `executor.memoryOverhead`
- Use G1GC for incremental collection
- Set `spark.memory.fraction` to reduce memory allocated for storage

### Scenario 2: Frequent GC pauses slowing jobs
**Why:** Old GC (CMS or Parallel GC) doing Full GC
**Fix:**
- Use G1GC for better pause-time guarantees
- Tune `MaxGCPauseMillis`
- Set `InitiatingHeapOccupancyPercent` lower (start GC sooner)

### Scenario 3: Spark spilling to disk heavily
**Why:** Memory pressure; GC trying to compact heap instead of freeing up
**Fix:**
- Use `spark.memory.storageFraction` to balance storage vs execution
- Enable G1GC
- Avoid large rows/partitions (use coalesce, repartition, bucketing)

---

## 7. Recommended GC Configurations

### Moderate-Sized Job (100GB data)

```bash
--conf "spark.executor.memory=8g" \
--conf "spark.executor.memoryOverhead=2g" \
--conf "spark.executor.extraJavaOptions=-XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:InitiatingHeapOccupancyPercent=30 -XX:MaxGCPauseMillis=200 -XX:+UseStringDeduplication"
```

### Memory-Sensitive Job (1TB+, wide joins)

```bash
--conf "spark.executor.memory=16g" \
--conf "spark.executor.memoryOverhead=4g" \
--conf "spark.executor.extraJavaOptions=-XX:+UseG1GC -XX:InitiatingHeapOccupancyPercent=30 -XX:MaxGCPauseMillis=100 -XX:+ParallelRefProcEnabled -XX:+UseStringDeduplication -XX:+HeapDumpOnOutOfMemoryError -Xloggc:/tmp/gc.log"
```

---

## 8. Monitoring & Analysis Tools

| Tool | Purpose |
|------|---------|
| **Spark UI** | Stage → Task → GC Time % (if >10-15%, red flag) |
| **GC Logs** | Use `-Xloggc:<path>` and analyze with GCViewer, GCEasy.io |
| **Prometheus/Grafana/Datadog** | Memory and GC monitoring over time |

**Final Tips:**
- Use G1GC for most large-scale jobs
- Tune GC only **after** tuning partition size, caching, shuffling
- Avoid skew and wide records (reduces large object creation)
- Monitor GC time in Spark UI (>20% usually needs attention)
- Enable GC logging for production debugging

---

## 9. Off-Heap Memory in Detail

### What is Off-Heap Memory?
Memory allocated outside the Java heap by the JVM or native libraries (C/C++), not managed by the JVM Garbage Collector.

### Why Off-Heap Exists:
- **Avoid GC Overhead**: Large objects in heap = frequent/full GCs. Off-heap avoids this entirely.
- **Improve Performance**: Native memory access is faster for certain operations.
- **Support for Native Libraries**: Arrow, BLAS, Netty, Kryo can allocate memory off-heap.

### Where Off-Heap Memory is Used in Spark

| Component | Usage |
|-----------|-------|
| Shuffle | Buffers allocated in off-heap for transferring data |
| Tungsten Engine | Uses off-heap for binary row format (efficient caching) |
| Broadcast Variables | Serialized data may be stored off-heap |
| Spark SQL | Cached tables in binary format (columnar storage) |
| PySpark | Arrow-based UDFs and Pandas UDFs use off-heap via Arrow buffers |
| Netty | Internal I/O – allocates off-heap buffers |

### How to Enable and Control Off-Heap Memory

```bash
# Step 1: Enable Off-Heap Memory
--conf spark.memory.offHeap.enabled=true

# Step 2: Allocate Size
--conf spark.memory.offHeap.size=4g
```

### JVM Memory vs Off-Heap Memory

| Feature | Heap | Off-Heap |
|---------|------|----------|
| Managed by GC | Yes | No |
| Tuned via | `-Xmx` / `spark.executor.memory` | `spark.memory.offHeap.size` |
| GC overhead | High (object churn) | None |
| Performance | Slower due to GC | Fast & predictable |
| Use cases | Business logic, UDFs, small objects | Caching, shuffle, native buffers, Spark SQL |

### Use Case: PySpark UDFs with Arrow

When using Pandas UDFs:
1. Spark converts DataFrame to Arrow batches
2. Arrow allocates off-heap memory for the buffer (columnar format)
3. After execution, Spark converts back to internal row format

**Benefits:** Zero-copy conversion, avoids GC pauses

### What Happens If Off-Heap Sized Incorrectly?

| Issue | Result |
|-------|--------|
| Too Small | `OutOfMemoryError: Direct buffer memory` or `arrow.memory.OutOfMemoryError` |
| Too Large + Small OS Memory | OS swaps or OOM-kills the executor |

### Important Off-Heap Parameters

| Parameter | Description |
|-----------|-------------|
| `spark.memory.offHeap.enabled` | Enables use of off-heap memory |
| `spark.memory.offHeap.size` | How much off-heap memory to allocate |
| `spark.executor.memoryOverhead` | Covers off-heap + native memory (PySpark, shuffle buffers) |
| `spark.sql.execution.arrow.pyspark.enabled` | Enables Arrow optimization (uses off-heap) |
| `-XX:MaxDirectMemorySize` | JVM cap on direct memory |

### Example Spark Submit for Off-Heap Use

```bash
spark-submit \
--conf spark.executor.memory=8g \
--conf spark.executor.memoryOverhead=2g \
--conf spark.memory.offHeap.enabled=true \
--conf spark.memory.offHeap.size=4g \
--conf spark.sql.execution.arrow.pyspark.enabled=true
```

### Monitoring Off-Heap Usage
- **Spark UI**: Check task memory metrics and GC time
- **JVM metrics**: Track direct memory via Prometheus/Grafana
- **GC logs**: Absence of GC pressure with large jobs may indicate off-heap buffers in use

### Best Practices for Off-Heap in PySpark
- Set `memoryOverhead` high enough to cover off-heap + Python overhead
- Enable off-heap caching if using `persist(StorageLevel.OFF_HEAP)`
- Use Arrow with Pandas UDFs for large data transformations
- Avoid manually serializing huge data off-heap unless you know memory limits

### Off-Heap Summary

| Feature | Benefit |
|---------|---------|
| Off-Heap Memory | Faster, GC-free memory for native and Spark internal use |
| Used by | Arrow, Netty, Shuffle, Tungsten, PySpark |
| Controlled by | `spark.memory.offHeap.*` and `executor.memoryOverhead` |
| When to use | Large data, PySpark with Arrow, caching, Spark SQL |
| Warning | Don't forget to increase `memoryOverhead` and OS memory |