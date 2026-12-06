---
type: study-topic
area: Data Engineering
topic: "PySpark: Architecture"
source_url: "https://chatgpt.com/share/677c8a8d-0908-8001-82d5-1466fe7da49a"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Architecture

**Source:** https://chatgpt.com/share/677c8a8d-0908-8001-82d5-1466fe7da49a

---

## Spark Architecture Overview

Apache Spark is a distributed computing engine designed for processing large-scale data. Its architecture consists of three key components:

- Driver Program
- Cluster Manager
- Executors

---

## 1. Driver Program

The Driver Program is the central control unit of a Spark application. It's responsible for:

### Job Execution Control
- Manages the entire lifecycle of the Spark application.
- Splits high-level operations (like reading files or applying transformations) into smaller, distributed tasks.

### Maintains SparkContext
- The `SparkContext` is the entry point for a Spark application and allows communication with the Cluster Manager.
- It creates and manages DAG (Directed Acyclic Graph) for the application.

### Task Scheduling
- Converts the logical plan (a DAG of transformations) into a physical plan (tasks) and schedules them across the Executors.

### Collects Results
- Gathers results from the distributed tasks executed by the Executors.

### Key Process in the Driver
- Submits transformations (like `map`, `filter`, `groupBy`) and actions (like `count`, `collect`) to Spark.
- Tracks task progress and monitors failures.

---

## 2. Cluster Manager

The Cluster Manager is responsible for resource allocation and job scheduling. Spark supports different types of cluster managers:

| Cluster Manager | Description |
|-----------------|-------------|
| **Standalone** | Spark's built-in manager, suitable for small to medium jobs where Spark runs independently. |
| **Apache Hadoop YARN** | Integrates Spark into Hadoop's resource management system for distributed workloads. |
| **Apache Mesos** | A general-purpose cluster manager that supports Spark alongside other distributed systems. |

### Cluster Manager Responsibilities
- Allocates resources to Executors.
- Launches Executors on worker nodes.

---

## 3. Executors

The Executors are the worker processes that perform the actual computation on the data.

### Responsibilities of Executors

**Task Execution:**
- Each task (a part of the physical execution plan) is executed by an Executor.
- Executors process data as directed by the Driver.

**Data Storage:**
- Stores intermediate results of computations in memory or disk for re-use in subsequent stages.

**Fault Tolerance:**
- If an Executor fails, tasks can be re-assigned to other Executors to ensure job completion.

---

## Execution Flow in Spark

1. **Application Submission:** A Spark application is submitted via the `SparkContext` in the Driver Program.
2. **Building the DAG:** Transformations (e.g., `map`, `filter`) are lazily evaluated to create a DAG. This DAG is an execution plan representing dependencies between operations.
3. **Job Division:** The DAG is divided into smaller stages based on data shuffling boundaries. Each stage contains multiple tasks that can run in parallel.
4. **Task Scheduling:** The Driver submits the tasks to the Cluster Manager, which assigns them to Executors.
5. **Task Execution:** Executors process data as instructed. Tasks within a stage are executed in parallel across the cluster.
5. **Result Collection:** Once all stages are completed, the results are sent back to the Driver.

---

## Logical Components of Spark

### RDD (Resilient Distributed Dataset)
- The core data structure in Spark.
- Immutable, fault-tolerant, and distributed across the cluster.
- Two types of operations:
  - **Transformations** (e.g., `map`, `filter`): Create a new RDD.
  - **Actions** (e.g., `count`, `collect`): Trigger execution and produce a result.

### DAG (Directed Acyclic Graph)
- Logical representation of the computation flow.
- Spark optimizes this DAG before execution for efficiency.

### Stages and Tasks
- A **stage** is a set of tasks that can run in parallel without shuffling data.
- A **task** is a unit of work sent to an Executor.

### Shuffle
- Data movement between stages when operations like `groupBy` or `join` require redistributing data across partitions.
- Spark minimizes shuffling to optimize performance.

---

## Modes of Operation

### Local Mode
- Everything runs on a single machine.
- Useful for testing and debugging.

### Cluster Mode
- Driver runs on one machine (master node), and Executors run on worker nodes.

---

## Execution Breakdown

| Phase | Description |
|-------|-------------|
| **Logical Plan** | Spark creates a logical plan from the user's transformations. |
| **Optimized Logical Plan** | Spark applies optimizations like predicate pushdown or projection pruning. |
| **Physical Plan** | Spark converts the optimized logical plan into stages and tasks. |
| **Task Execution** | Executors execute tasks in parallel across the cluster. |

---

## Lineage, DAG, Logical Plan, Optimized Logical Plan, Physical Plan

### 1. Lineage

**Definition:**
Lineage is the record of all transformations (operations like `map`, `filter`, `reduceByKey`) applied to an RDD (or DataFrame) to produce the final result. It's like a "log" that Spark maintains to track the sequence of operations that created an RDD or a dataset.

**Purpose:**
- **Fault Tolerance:** If any partition of the RDD is lost due to node failure, Spark can use the lineage to recompute the lost data.
- **Efficient Execution:** Instead of storing all intermediate data, Spark recomputes lost partitions when necessary.

**How it works:**
- Every RDD transformation is a lazy operation (it doesn't execute immediately).
- Spark maintains a dependency graph showing how the RDDs are derived from each other.

**Example:**
```python
rdd = sc.textFile("data.txt")       # Load data
filtered_rdd = rdd.filter(...)     # Transformation
mapped_rdd = filtered_rdd.map(...) # Transformation
result = mapped_rdd.collect()      # Action
```

**Lineage here is:**
```
rdd → filter → map → collect
```

---

### 2. DAG (Directed Acyclic Graph)

**Definition:**
The DAG in Spark represents the logical flow of computations that need to be performed. It is a graph where:
- Nodes represent RDDs (or datasets).
- Edges represent the transformations applied to those RDDs.
- The graph is directed (flows in one direction) and acyclic (no loops or cycles), ensuring a one-way flow of computation.

**Role in Spark Execution:**
- Spark creates a DAG as soon as you define transformations on an RDD or DataFrame.
- This DAG represents dependencies between operations and helps Spark optimize the execution by grouping operations into stages.

**Example:**
```python
rdd = sc.textFile("data.txt")        # Load data
filtered = rdd.filter(lambda x: ...) # Filter rows
mapped = filtered.map(lambda x: ...) # Map rows
grouped = mapped.groupByKey()        # Group by key
result = grouped.collect()           # Trigger execution
```

**DAG Example:**
```
rdd → filter → map → groupByKey → collect
```
Spark breaks this into stages based on shuffle boundaries (e.g., `groupByKey` triggers a shuffle).

---

### 3. Logical Plan

**Definition:**
A logical plan is the initial, high-level representation of your query or job. It represents what operations need to be performed, without considering how they will be executed.

**Characteristics:**
- Created as soon as you define transformations on RDDs or DataFrames.
- Does not include any details about optimizations or physical execution (e.g., how tasks will be scheduled or where shuffles will occur).
- Generated in a DAGScheduler.

**Example:** For a query like:
```python
df = spark.read.csv("data.csv")
filtered = df.filter("age > 25")
result = filtered.groupBy("city").count()
```

The logical plan would look something like:
```
Scan data.csv → Filter rows → Group by city → Count rows
```

---

### 4. Optimized Logical Plan

**Definition:**
The optimized logical plan is the logical plan after Spark applies query optimizations to improve performance. It still represents what operations to perform, but with optimization rules applied.

**Optimizations Applied:**

| Optimization | Description |
|--------------|-------------|
| **Predicate Pushdown** | Push filters (filter or where clauses) as close as possible to the data source to reduce the amount of data read. Example: Only read rows where `age > 25` from the CSV file instead of reading the entire file. |
| **Projection Pruning** | Select only the required columns from the data source. Example: If only `city` and `age` are required, Spark will ignore all other columns. |
| **Column Pruning** | Removes unnecessary columns from the query plan. |

**Example:** For the query:
```python
df = spark.read.csv("data.csv")
filtered = df.filter("age > 25")
result = filtered.groupBy("city").count()
```

The unoptimized logical plan might scan all columns and rows.
The optimized logical plan ensures:
- Filters (`age > 25`) are applied at the data source.
- Only `city` and `age` columns are read.

---

### 5. Physical Plan

**Definition:**
The physical plan is the low-level, detailed execution plan that specifies how the query will be executed on the cluster. It takes into account:
- Physical operators (e.g., scan, filter, join, shuffle).
- Execution strategies (e.g., in-memory vs. on-disk).

**Generation:**
- After creating an optimized logical plan, Spark converts it into a physical plan.
- The Catalyst Optimizer in Spark chooses the most efficient execution strategy (e.g., broadcast join vs. shuffle join).

**Stages in Physical Plan:**

| Stage Type | Description |
|------------|-------------|
| **Pipeline Stages** | A sequence of transformations that can execute without shuffling data is grouped into a stage. Example: `filter → map` can run in the same stage. |
| **Shuffle Stages** | Operations like `groupBy` or `join` require data to be redistributed, creating a new stage. |

**Example:** For the query:
```python
df = spark.read.csv("data.csv")
result = df.filter("age > 25").groupBy("city").count().collect()
```

The physical plan might include:
- **Stage 1:** Read `data.csv`, filter `age > 25`, and partition by `city`.
- **Stage 2:** Perform the `count()` aggregation.

---

## Workflow Summary

| Component | Description |
|-----------|-------------|
| **Lineage** | Tracks all transformations applied to the data. |
| **DAG** | A directed acyclic graph that represents the logical flow of operations. |
| **Logical Plan** | High-level description of operations (what to do). |
| **Optimized Logical Plan** | Improved logical plan after applying query optimizations. |
| **Physical Plan** | Low-level, detailed plan of how the query will execute. |