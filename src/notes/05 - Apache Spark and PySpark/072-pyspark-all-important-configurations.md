---
type: study-topic
area: Data Engineering
topic: "PySpark: All Important Configurations"
source_url: "https://chatgpt.com/share/6884a700-b108-800b-8782-0c068a5f653f"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: All Important Configurations

**Source:** https://chatgpt.com/share/6884a700-b108-800b-8782-0c068a5f653f

---

## Core Configuration Categories

### 1. Executor & Driver Configuration

| Config | Description | When to Use |
|--------|-------------|-------------|
| `spark.executor.memory` | Amount of memory per executor (e.g. 4g) | Tune based on dataset size; increase if you face OOM errors in tasks |
| `spark.executor.cores` | Number of cores per executor | Set depending on task parallelism and cluster core availability |
| `spark.num.executors` | Total number of executors | Helps control cluster utilization and job parallelism |
| `spark.driver.memory` | Driver memory (e.g. 2g) | Needed when driver is doing large data handling or broadcasting |
| `spark.driver.cores` | Number of cores for driver | Set only in cluster mode (e.g., for Spark on YARN) |

### 2. Memory Management

| Config | Default | Description | When to Use |
|--------|---------|-------------|-------------|
| `spark.memory.fraction` | 0.6 | Fraction of executor memory for execution + storage | Adjust to balance between caching and shuffle processing |
| `spark.memory.storageFraction` | 0.5 | Part of memory.fraction used for caching/persisting data | Increase if you do heavy caching |
| `spark.executor.memoryOverhead` | max(384MB, 0.1 * executor.memory) | Off-heap memory | Increase if using UDFs, spilling, Arrow, or large shuffle |
| `spark.memory.offHeap.enabled` | false | Enable off-heap memory | Required for Tungsten off-heap storage or when avoiding GC pressure |
| `spark.memory.offHeap.size` | 0 | Off-heap memory size | Tune for Arrow, unsafe row formats, etc. |

### 3. Shuffle & Serialization

| Config | Default | Description | When to Use |
|--------|---------|-------------|-------------|
| `spark.serializer` | JavaSerializer | Serializer for RDD | Use `KryoSerializer` for better performance and smaller size |
| `spark.shuffle.compress` | true | Compress shuffle output | Leave enabled for large shuffles to reduce IO |
| `spark.shuffle.spill.compress` | true | Compress spilled shuffle files | Leave enabled for memory-constrained shuffles |
| `spark.io.compression.codec` | lz4 | Codec for compressing data | Use `lz4` for speed, `snappy` for balance |
| `spark.shuffle.manager` | sort | Shuffle manager | Mostly internal; prefer sort shuffle for better scalability |
| `spark.reducer.maxSizeInFlight` | 48m | Max size of map outputs fetched in-flight per reduce task | Decrease for low memory, increase for faster fetches |
| `spark.shuffle.file.buffer` | 32k | Buffer size in shuffle file writes | Tune for large writes or when seeing too many small IOs |

### 4. Dynamic Allocation

| Config | Default | Description | When to Use |
|--------|---------|-------------|-------------|
| `spark.dynamicAllocation.enabled` | false | Enable dynamic scaling of executors | Use in shared clusters or unpredictable workloads |
| `spark.dynamicAllocation.minExecutors` | 0 | Minimum number of executors | Lower bound for scaling |
| `spark.dynamicAllocation.maxExecutors` | infinite | Upper limit for executors | Control runaway scaling |
| `spark.dynamicAllocation.executorIdleTimeout` | 60s | Time before killing idle executors | Useful for cost optimization in auto-scaling |

### 5. Parallelism & Partitioning

| Config | Default | Description | When to Use |
|--------|---------|-------------|-------------|
| `spark.default.parallelism` | varies | Default parallelism for RDDs | Should be set to ~2x total cores |
| `spark.sql.shuffle.partitions` | 200 | Number of partitions in shuffle (joins, groupBy, etc) | Tune based on input data size (e.g., 100–200 per GB of data) |
| `spark.sql.files.maxPartitionBytes` | 128MB | Max bytes per file partition when reading | Reduce to increase parallelism for large files |
| `spark.sql.files.openCostInBytes` | 4MB | Cost of opening a file during planning | Helps decide partitioning for many small files |

### 6. Broadcast & Joins

| Config | Default | Description | When to Use |
|--------|---------|-------------|-------------|
| `spark.sql.autoBroadcastJoinThreshold` | 10MB | Size threshold for broadcasting | Increase for small dimension tables (20–50MB) |
| `spark.sql.broadcastTimeout` | 300s | Timeout for broadcasting a table | Increase if large broadcast tables or slow cluster |

### 7. Speculative Execution

| Config | Default | Description | When to Use |
|--------|---------|-------------|-------------|
| `spark.speculation` | false | Enables speculative task re-execution | Useful if some tasks are slower (stragglers) |
| `spark.speculation.multiplier` | 1.5 | Defines slow task threshold (e.g., 1.5x median) | Helps in skewed workloads |
| `spark.speculation.quantile` | 0.75 | Percent of tasks that must be complete before speculation | Tune if speculation is not triggering when expected |

### 8. Fail & Retry Behavior

| Config | Default | Description | When to Use |
|--------|---------|-------------|-------------|
| `spark.task.maxFailures` | 4 | Number of retries before task failure | Increase in unstable environments |
| `spark.stage.maxConsecutiveAttempts` | 4 | Retry attempts before failing stage | Tune during intermittent node failures |

### 9. Debugging & Logging

| Config | Default | Description | When to Use |
|--------|---------|-------------|-------------|
| `spark.eventLog.enabled` | false | Enable Spark event logs | Required for Spark History Server |
| `spark.eventLog.dir` | - | Directory to store event logs | Use in production for job audit/troubleshooting |
| `spark.ui.retainedJobs` | 1000 | Number of jobs retained on Spark UI | Tune to avoid memory overhead on driver |
| `spark.sql.ui.explainMode` | formatted | Control UI explain mode | Helpful for understanding query plans |

---

## How to Set Configurations in PySpark

### Method 1: Using SparkConf at SparkSession Creation

```python
from pyspark.conf import SparkConf
from pyspark.sql import SparkSession

conf = SparkConf()
conf.set("spark.executor.memory", "4g")
conf.set("spark.executor.cores", "2")
conf.set("spark.num.executors", "10")
conf.set("spark.sql.shuffle.partitions", "200")

spark = SparkSession.builder \
    .appName("MyApp") \
    .config(conf=conf) \
    .getOrCreate()
```

### Method 2: Using .config() in SparkSession.builder (Most Common)

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder \
    .appName("MyApp") \
    .config("spark.executor.memory", "4g") \
    .config("spark.executor.cores", "2") \
    .config("spark.executor.memoryOverhead", "1g") \
    .config("spark.sql.shuffle.partitions", "300") \
    .getOrCreate()
```

### Method 3: Setting Configs at Runtime

```python
# Set a config
spark.conf.set("spark.sql.autoBroadcastJoinThreshold", 20 * 1024 * 1024)  # 20MB

# Get a config
threshold = spark.conf.get("spark.sql.autoBroadcastJoinThreshold")
print(f"Broadcast Threshold: {threshold}")
```

> **Note:** Not all configurations can be changed at runtime. Some (like executor memory/cores) only apply at session start.

### Method 4: Via spark-submit (CLI)

```bash
spark-submit \
  --conf spark.executor.memory=4g \
  --conf spark.executor.cores=2 \
  --conf spark.sql.shuffle.partitions=300 \
  your_script.py
```

---

## Complete Example: PySpark Script with Configs

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder \
    .appName("ConfigExample") \
    .config("spark.executor.memory", "6g") \
    .config("spark.executor.cores", "2") \
    .config("spark.executor.memoryOverhead", "1g") \
    .config("spark.sql.shuffle.partitions", "400") \
    .config("spark.sql.autoBroadcastJoinThreshold", 50 * 1024 * 1024) \
    .config("spark.serializer", "org.apache.spark.serializer.KryoSerializer") \
    .getOrCreate()

# Confirm a setting
print("Broadcast threshold (bytes):", spark.conf.get("spark.sql.autoBroadcastJoinThreshold"))
```

---

## AWS Glue Specific Configurations

### Important Configs for AWS Glue (Glue 2.0/3.0/4.0)

| Config | Example Value | Purpose |
|--------|---------------|---------|
| `--conf spark.executor.memory` | "6g" | Control memory per executor (default: ~4g for G.1X) |
| `--conf spark.executor.cores` | "2" | Set executor parallelism |
| `--conf spark.sql.shuffle.partitions` | "200" | Tune number of shuffle partitions |
| `--conf spark.sql.execution.arrow.pyspark.enabled` | "true" | Enable Arrow optimization |
| `--conf spark.sql.broadcastTimeout` | "600" | Increase if broadcast joins timeout |
| `--conf spark.serializer` | "org.apache.spark.serializer.KryoSerializer" | Faster, smaller serialization |
| `--conf spark.sql.autoBroadcastJoinThreshold` | "20971520" (20MB) | Increase for small lookup joins |
| `--conf spark.sql.files.maxPartitionBytes` | "134217728" (128MB) | Max split size for file-based reads |
| `--conf spark.dynamicAllocation.enabled` | "false" | Not supported in Glue but sometimes used to avoid warnings |

### How to Set Configs in AWS Glue

#### 1. Job Parameters (--conf) - Recommended for Production

In Glue Studio or Job script:
1. Go to "Job Details" → "Script Parameters (Optional)"
2. Add key-value pairs:

```bash
--conf
spark.sql.shuffle.partitions=200
--conf
spark.executor.memory=6g
--conf
spark.executor.cores=2
--conf
spark.sql.autoBroadcastJoinThreshold=20971520
```

#### 2. Setting in the Script

```python
from awsglue.context import GlueContext
from pyspark.context import SparkContext

glueContext = GlueContext(SparkContext.getOrCreate())
spark = glueContext.spark_session

# Runtime configs (only works for a few keys)
spark.conf.set("spark.sql.shuffle.partitions", "200")
spark.conf.set("spark.sql.autoBroadcastJoinThreshold", 20 * 1024 * 1024)
```

> **Note:** This works mostly for reading behavior, not executor-level configs.

### Best Practices for AWS Glue Configs

| Area | Setting | Notes |
|------|---------|-------|
| Performance | `spark.sql.shuffle.partitions = 200-500` | Based on data volume |
| Joins | `spark.sql.autoBroadcastJoinThreshold = 20MB` | Helps with small lookups |
| Serialization | `spark.serializer = KryoSerializer` | Better for complex data |
| File reading | `spark.sql.files.maxPartitionBytes = 128MB` | Controls input parallelism |
| Broadcast | `spark.sql.broadcastTimeout = 600` | Increase for large dimension tables |

### AWS Glue Worker Types

| Worker Type | Executors | Memory | Use |
|-------------|-----------|--------|-----|
| G.1X | 1 executor | 16GB (10GB usable) | General purpose |
| G.2X | 2 executors | 32GB | For large data |
| G.025X | Shared | 4GB | Low-cost dev/testing |

> **Note:** Set `--conf spark.executor.memory=10g` only if overriding Glue's default memory limits carefully; otherwise rely on Glue's automatic allocation.

### Example: PySpark Glue Job Script

```python
from awsglue.context import GlueContext
from pyspark.context import SparkContext

glueContext = GlueContext(SparkContext.getOrCreate())
spark = glueContext.spark_session

# Runtime tuning
spark.conf.set("spark.sql.shuffle.partitions", "300")
spark.conf.set("spark.sql.autoBroadcastJoinThreshold", 20 * 1024 * 1024)
spark.conf.set("spark.sql.files.maxPartitionBytes", 128 * 1024 * 1024)
```