---
type: study-topic
area: Data Engineering
topic: "Hadoop Architecture Overview"
source_url: "https://chatgpt.com/share/684cf375-a2d4-8001-a643-6ee5833347f9"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# Hadoop Architecture Overview

**Source:** https://chatgpt.com/share/684cf375-a2d4-8001-a643-6ee5833347f9

---

## Overview

Hadoop is designed to manage and process huge amounts of data across a distributed network of computers. It's highly fault-tolerant, scalable, and built to handle large datasets by splitting them up and processing them in parallel. The core of Hadoop's architecture consists of two primary parts:

- **Hadoop Distributed File System (HDFS):** A distributed storage system that stores data across multiple nodes
- **MapReduce:** A programming model and processing engine that distributes and processes data in parallel across the nodes
- **YARN (Yet Another Resource Negotiator):** Manages and allocates resources for all applications running on Hadoop

---

## Core Components

### HDFS (Hadoop Distributed File System)

Think of HDFS as a huge virtual hard drive made by combining the disk space of multiple computers.

| Component | Role |
|-----------|------|
| **NameNode** | Master node. Keeps track of where data is stored and ensures data integrity. Like the "index" of a library. |
| **DataNode** | Worker nodes where actual data is stored. Files split into blocks (default 128 MB), each block replicated across multiple DataNodes for redundancy. |
| **Secondary NameNode** | Not a backup, but a helper that takes snapshots of NameNode metadata to prevent data loss. |

### MapReduce (Classic Processing Engine)

| Component | Role |
|-----------|------|
| **JobTracker** | Manages and distributes jobs to worker nodes (like a restaurant manager assigning tasks to chefs). |
| **TaskTracker** | Nodes that perform assigned tasks (Map or Reduce steps). |

*Note: In Hadoop 2+, YARN replaces JobTracker/TaskTracker for resource management.*

### YARN (Yet Another Resource Negotiator)

| Component | Role |
|-----------|------|
| **ResourceManager** | Central manager for resources. Tracks all available and occupied resources in the cluster. |
| **NodeManager** | Runs on each node to monitor resources and report back to ResourceManager. |

---

## MapReduce Job: Detailed Phase Execution Order

The exact internal execution order in a MapReduce job:

```
1. Input Splitting (InputFormat)
2. Mapping (Mapper)
3. Combiner (Optional - executed on Mapper output)
4. Partitioning (assigns keys to reducers)
5. Shuffling (transfers Mapper output to correct Reducers)
6. Sorting (by key before input to Reducer)
7. Reducing (Reducer)
8. Output Writing (OutputFormat)
```

### Phase Details

#### 1. Input Splitting
- **Purpose:** Divide large input data into manageable chunks for parallel processing
- **Mechanism:** `InputFormat` divides data into logical splits (e.g., 128 MB blocks)
- **Example:** 1 GB file with 128 MB splits → 8 chunks, each processed by a separate Map task

#### 2. Mapping
- **Purpose:** Process each input split independently, generate intermediate key-value pairs
- **Mechanism:** Mapper reads split, applies logic, emits key-value pairs
- **Example (Word Count):** `("word1", 1), ("word2", 1), ("word1", 1)`

#### 3. Combiner (Optional)
- **Purpose:** Local aggregation on Mapper side to reduce network transfer
- **Condition:** Only if operation is associative and idempotent (sum, count)
- **Example:** `("apple", 1), ("apple", 1)` → `("apple", 2)` before shuffle

#### 4. Partitioning
- **Purpose:** Determine which reducer handles each key
- **Mechanism:** `Partitioner` assigns keys (typically `hash(key) % num_reducers`)
- **Goal:** Even distribution of workload across reducers

#### 5. Shuffling
- **Purpose:** Transfer intermediate data from Mappers to correct Reducers
- **Mechanism:** Network copy based on partitioning
- **Note:** Involves significant network I/O

#### 6. Sorting
- **Purpose:** Sort received data by key within each Reducer
- **Mechanism:** Ensures deterministic, grouped input to Reducer function

#### 7. Reducing
- **Purpose:** Process and aggregate all values for each key to generate final output
- **Example:** `("apple", [1, 1, 1])` → `("apple", 3)`

#### 8. Output Writing
- **Purpose:** Write final key-value pairs to HDFS or configured `OutputFormat`
- **Result:** Available for downstream analysis

---

## Hadoop Ecosystem Integration

### Hive
- **What:** Data warehouse infrastructure on Hadoop, SQL-like HiveQL
- **How:** Translates HiveQL → MapReduce (or Tez/Spark) jobs
- **Use Case:** Batch processing, structured data analysis, data summaries

**Hive Example:**
```sql
-- Create table
CREATE TABLE employee (name STRING, age INT, department STRING)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ','
STORED AS TEXTFILE;

-- Load data
LOAD DATA INPATH '/path/to/employee_data.csv' INTO TABLE employee;

-- Query
SELECT department, AVG(age) FROM employee GROUP BY department;
```

### PySpark
- **What:** Python API for Spark, fast in-memory processing engine
- **How:** Reads/writes HDFS, leverages distributed processing
- **Use Case:** Real-time analytics, complex transformations, faster than MapReduce

**PySpark Example:**
```python
from pyspark.sql import SparkSession

# Initialize Spark session
spark = SparkSession.builder.appName("ExampleApp").getOrCreate()

# Read data from HDFS
df = spark.read.csv("hdfs:///path/to/data.csv", header=True, inferSchema=True)

# Transform
result = df.groupBy("department").avg("age")

# Write result back to HDFS
result.write.csv("hdfs:///path/to/output.csv")

# Stop session
spark.stop()
```

### Hive + PySpark Interoperation
```
1. Data Ingestion in Hive → Load large dataset
2. Query/Transform in HiveQL → Structure/summarize data
3. Advanced Processing in PySpark → Load Hive tables, complex transforms, real-time analytics
```

---

## Architecture Diagram (Text Representation)

```
┌─────────────────────────────────────────────────────────────────┐
│                        HADOOP CLUSTER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐                                               │
│  │  NameNode    │ ◄─── HDFS Metadata                            │
│  │  (Master)    │                                               │
│  └──────┬───────┘                                               │
│         │                                                       │
│  ┌──────┴───────┐    ┌──────────────┐    ┌──────────────┐      │
│  │  DataNode 1  │    │  DataNode 2  │    │  DataNode N  │      │
│  │  (Blocks)    │    │  (Blocks)    │    │  (Blocks)    │      │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘      │
│         │                   │                   │               │
│  ┌──────┴───────────────────┴───────────────────┴───────┐      │
│  │                    YARN                                │      │
│  │  ┌─────────────┐       ┌─────────────┐               │      │
│  │  │ ResourceMgr │◄─────►│ NodeManager │  (per node)   │      │
│  │  └─────────────┘       └─────────────┘               │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  MapReduce / Spark / Tez Jobs run on YARN containers            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Differences: MapReduce vs YARN vs Spark

| Aspect | MapReduce (Classic) | YARN | Spark |
|--------|---------------------|------|-------|
| **Resource Mgmt** | JobTracker/TaskTracker | ResourceManager/NodeManager | Uses YARN (or K8s/Standalone) |
| **Processing** | Disk-based, batch | Resource scheduler | In-memory, batch + streaming |
| **Speed** | Slower (disk I/O) | N/A | 10-100x faster for iterative |
| **API** | Java MapReduce | N/A | Scala, Java, Python, R, SQL |

---

## Related Topics

- [[008-hive-metastore-and-bucketing]] — Hive internals
- [[025-pyspark-delta-table]] — Delta Lake on Spark
- [[035-hive-optimization-techniques]] — Hive performance
- [[050-pyspark-cluster-resource-configuration]] — Spark on YARN config
- [[063-pyspark-external-shuffle-service]] — Shuffle service for Spark on YARN