---
type: study-topic
area: Data Engineering
topic: "PySpark Cluster Configuration"
source_url: "https://chatgpt.com/share/6874c19f-566c-800b-8e24-84ef31e3e16a"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark Cluster Configuration

**Source:** https://chatgpt.com/share/6874c19f-566c-800b-8e24-84ef31e3e16a

---

## Overview

PySpark configuration parameters control how a Spark application uses cluster resources (executors, memory, cores, parallelism). Proper configuration balances resource utilization, performance, and cost.

---

## Core Configuration Parameters

### 1. `spark.master` — Where Work Runs

| Value | Description |
|-------|-------------|
| `local` | Runs on local machine using all available cores |
| `local[4]` | Runs locally with 4 CPU cores |
| `yarn` | Runs on Hadoop YARN cluster |
| `spark://<host:port>` | Runs on Spark standalone cluster |
| `k8s://<url>` | Runs on Kubernetes |

### 2. `spark.app.name` — Application Name

Name appearing in logs and cluster UI for identification.

```python
spark.app.name = "BreadMaker"
```

### 3. `spark.executor.memory` — Memory per Executor

Memory allocated to each executor for task processing and caching.

```python
spark.executor.memory = "2g"  # 2 GB per executor
```

**Analogy:** How much dough each baker gets at once. Too little = frequent refetching; too much = waste.

### 4. `spark.executor.cores` — Cores per Executor

Number of CPU cores each executor uses for parallel task execution.

```python
spark.executor.cores = 4  # 4 cores = 4 concurrent tasks per executor
```

### 5. `spark.driver.memory` — Driver Memory

Memory for the driver process (central coordinator).

```python
spark.driver.memory = "1g"  # 1 GB for driver
```

### 6. `spark.num.executors` / `spark.executor.instances` — Number of Executors

Total executor count for the application.

```python
spark.num.executors = 10
```

### 7. `spark.sql.shuffle.partitions` — Shuffle Partitions

Number of partitions for shuffle operations (joins, groupBy, etc.). Default: 200.

```python
spark.sql.shuffle.partitions = 200
```

**Key Insight:** Too many partitions = scheduling overhead; too few = bottlenecks.

### 8. `spark.default.parallelism` — Default Parallelism

Default number of parallel tasks for RDD operations. Rule of thumb: 2–3× CPU cores.

### 9. `spark.serializer` — Serialization

```python
spark.serializer = "org.apache.spark.serializer.KryoSerializer"
```

Kryo is faster and more compact than Java serialization.

### 10. `spark.memory.fraction` — Memory Allocation

Fraction of executor memory for computation vs storage. Default: 0.6.

```python
spark.memory.fraction = 0.6
```

### 11. `spark.network.timeout` — Executor Timeout

Timeout for executor heartbeats. Default: 120s.

```python
spark.network.timeout = "120s"
```

### 12. `spark.eventLog.enabled` & `spark.eventLog.dir` — Event Logging

Enable logging for Spark UI history.

```python
spark.eventLog.enabled = true
spark.eventLog.dir = "hdfs:///spark-events"
```

---

## Parameter Groupings

| Category | Parameters |
|----------|------------|
| **Resource Management** | `spark.executor.memory`, `spark.executor.cores`, `spark.num.executors` |
| **Parallelism** | `spark.sql.shuffle.partitions`, `spark.default.parallelism` |
| **Fault Tolerance** | `spark.network.timeout`, `spark.eventLog.enabled` |
| **Serialization & Efficiency** | `spark.serializer`, `spark.memory.fraction` |

---

## spark-submit Parameters

When submitting jobs via `spark-submit`, parameters are passed as command-line flags.

### 1. `--master` — Cluster Manager

```bash
spark-submit --master yarn my_app.py
spark-submit --master local[4] my_app.py
spark-submit --master k8s://https://k8s-host:443 my_app.py
```

### 2. `--deploy-mode` — Driver Location

| Mode | Description |
|------|-------------|
| `client` | Driver runs locally (debugging) |
| `cluster` | Driver runs on cluster node (production) |

```bash
spark-submit --master yarn --deploy-mode cluster my_app.py
```

### 3. `--name` — Application Name

```bash
spark-submit --name "Data Processing Job" my_app.py
```

### 4. `--num-executors` — Executor Count

```bash
spark-submit --num-executors 10 my_app.py
```

### 5. `--executor-cores` — Cores per Executor

```bash
spark-submit --executor-cores 4 my_app.py
```

### 6. `--executor-memory` — Memory per Executor

```bash
spark-submit --executor-memory 8g my_app.py
```

### 7. `--driver-memory` — Driver Memory

```bash
spark-submit --driver-memory 4g my_app.py
```

### 8. `--files` & `--archives` — Distribute Files

```bash
spark-submit --files config.json my_app.py
spark-submit --archives my_env.zip#env my_app.py
```

### 9. `--py-files` — Python Dependencies

```bash
spark-submit --py-files helper_functions.zip my_app.py
```

### 10. `--conf` — Custom Spark Configs

```bash
spark-submit --conf spark.sql.shuffle.partitions=200 \
             --conf spark.eventLog.enabled=true \
             my_app.py
```

### 11. `--jars` — Java/Scala JARs

```bash
spark-submit --jars my_dependency.jar my_app.py
```

### 12. `--packages` — Maven Dependencies

```bash
spark-submit --packages org.apache.spark:spark-avro_2.12:3.3.1 my_app.py
```

### 13. `--class` — Main Class (Scala/Java)

```bash
spark-submit --class com.example.Main my_app.jar
```

### 14. `--queue` — YARN Queue

```bash
spark-submit --queue priority_queue my_app.py
```

---

## Complete spark-submit Example

```bash
spark-submit \
  --master yarn \
  --deploy-mode cluster \
  --name "Data Processing Job" \
  --num-executors 5 \
  --executor-cores 4 \
  --executor-memory 8g \
  --driver-memory 4g \
  --files config.json \
  --py-files utils.zip \
  --conf spark.sql.shuffle.partitions=200 \
  my_app.py
```

---

## Driver-Executor Interaction

### Driver (Mission Control)
- Maintains DAG (Directed Acyclic Graph)
- Converts DAG → stages → tasks
- Schedules tasks to executors (data locality awareness)
- Collects results, handles errors

### Executors (Workforce)
- Execute assigned tasks
- Store intermediate data in memory (cache/persist)
- Report results back to driver

### Interaction Flow

```
1. spark-submit → Driver starts, requests resources from cluster manager
2. Driver reads code → builds DAG (map, filter, groupBy, etc.)
3. Driver splits DAG into stages (wide dependencies = stage boundaries)
4. Driver splits stages into tasks (one task per partition)
5. Driver assigns tasks to executors (prefer data locality)
6. Executors: Load data → Compute → Store intermediate → Send results
7. Driver collects final results → Output
```

---

## Resource Planning Example

### Cluster: 10 nodes × 16 cores × 64 GB RAM

| Step | Calculation | Result |
|------|-------------|--------|
| **OS Reserve** | 2 GB per node | 62 GB available/node |
| **Cores per executor** | 5 (leaves room for system) | 3 executors/node |
| **Executors total** | 10 nodes × 3 | 30 executors |
| **Memory per executor** | 62 GB ÷ 3 | 20.67 GB |
| **Executor overhead** | 10% of 20.67 GB | ~2 GB |
| **Usable executor memory** | 20.67 - 2 | ~18.67 GB |
| **Driver memory** | Separate allocation | 4 GB (typical) |

### spark-submit Command

```bash
spark-submit \
  --master yarn \
  --deploy-mode cluster \
  --num-executors 30 \
  --executor-cores 5 \
  --executor-memory 20g \
  --driver-memory 4g \
  my_app.py
```

**Key Clarification:** Driver memory is separate from executor/node memory — managed by cluster manager independently.

---

## Partition Overhead: Why Too Many Partitions Hurt

### Overhead Types

| Overhead Type | Why It Happens |
|---------------|----------------|
| **Scheduling** | Driver tracks thousands of tasks; cluster manager assigns resources |
| **Memory** | Each task uses executor memory/CPU even for tiny work; JVM metadata, GC pressure |
| **Network I/O (Shuffles)** | More shuffle files = more disk seeks, fragmented files, fetch failures |
| **Diminishing Returns** | 100 cores can only run 100 tasks; 10,000 partitions = 9,900 queued |

### Rule of Thumb

- **General jobs:** 2–4 tasks per available core
- **Large shuffles (joins):** Experiment, avoid thousands unless needed
- **Ideal partition size:** 100–200 MB each

### When Many Partitions Help
- Massive datasets (100s GB–TB) for better load balancing
- Writing partitioned Parquet (`partitionBy("country", "year")`)

---

## Dynamic Allocation

Enable automatic executor scaling based on workload:

```python
spark.conf.set("spark.dynamicAllocation.enabled", "true")
spark.conf.set("spark.dynamicAllocation.minExecutors", "5")
spark.conf.set("spark.dynamicAllocation.maxExecutors", "50")
```

---

## Common Tuning Scenarios

| Scenario | Recommendation |
|----------|----------------|
| **OOM errors** | Increase `spark.executor.memory`, reduce `spark.executor.cores` |
| **Slow shuffles** | Increase `spark.sql.shuffle.partitions` |
| **Driver OOM on collect()** | Increase `spark.driver.memory`, avoid large collects |
| **Underutilized cluster** | Increase `--num-executors` or enable dynamic allocation |
| **Long GC pauses** | Use Kryo serializer, tune `spark.memory.fraction`, off-heap |

---

## Related Topics

- [[050-pyspark-cluster-resource-configuration]] — Cluster sizing
- [[051-pyspark-memory-management]] — Memory internals
- [[082-why-shuffle-write-increases-data-size-1-5x-to-2x-happens-during-shuffle]] — Shuffle expansion
- [[063-pyspark-external-shuffle-service]] — External shuffle service