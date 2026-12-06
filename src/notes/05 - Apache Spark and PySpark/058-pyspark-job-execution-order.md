---
type: study-topic
area: Data Engineering
topic: "PySpark: Job Execution Order"
source_url: "https://chatgpt.com/share/684ba7a2-6458-8001-92ca-2f144f4ffc8b"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Job Execution Order

**Source:** https://chatgpt.com/share/684ba7a2-6458-8001-92ca-2f144f4ffc8b

---

## Spark Execution Flow Overview

```
User writes code ➝
RDD/DataFrame transformations are recorded (Lineage Graph) ➝
Action triggers job ➝
Logical Plan created ➝
Analyzed Logical Plan ➝
Optimized Logical Plan ➝
Physical Plan (with stages) ➝
Stages and Tasks scheduled ➝
Tasks executed on executors
```

---

## 1. Lineage Graph

**Created When:** You write transformations (`map`, `filter`, `select`, `join`, etc.)

**Creator:** The Driver program

**What:** A DAG of RDD/DataFrame transformations. It's a lazy representation (i.e., not executed yet).

**Purpose:** Helps Spark know how to recompute data in case of failure or caching.

### Example

```python
df = spark.read.csv("data.csv")
filtered_df = df.filter(df["age"] > 30)
grouped_df = filtered_df.groupBy("city").count()
```

Here, Spark records that `grouped_df` depends on `filtered_df`, which in turn depends on `df`.

### Spark Internals

Internally, this is stored as a lineage of transformations (for RDD) or logical plans (for DataFrames). This lineage is held until an action is called.

---

## 2. Logical Plan

**Created When:** An action is triggered (`show`, `collect`, `write`, etc.)

**Creator:** The Catalyst Optimizer in the Driver

**What:** A tree structure representing the high-level operations you want to perform.

### Stages:

1. **Unresolved Logical Plan:** Just captures column names, tables, etc.
2. **Analyzed Logical Plan:** Schema and column names are resolved using the catalog.
3. **Optimized Logical Plan:** Catalyst applies rule-based and cost-based optimizations like predicate pushdown, constant folding, etc.

### Example Optimization

```python
df.select("name").filter("age > 30")
```

Might be optimized to:

```python
df.filter("age > 30").select("name")
```

### Spark Internals

- `QueryExecution.logical` stores the logical plan.
- Catalyst rules are applied like `PushPredicateThroughJoin`, `CollapseProject`, etc.

---

## 3. Physical Plan

**Created When:** After the logical plan is optimized.

**Creator:** Catalyst Optimizer and SparkPlanner

**What:** Translates logical operations into physical operators (e.g., `HashAggregate`, `BroadcastJoin`).

Spark may generate multiple physical plans and choose the best one using cost-based estimation.

### Example: A join may be converted into either:
- `BroadcastHashJoin` (if one side is small)
- `SortMergeJoin` (for large sorted datasets)

### Internals

- `QueryExecution.executedPlan` is the physical plan.

---

## 4. Stage Creation

**Created When:** Right before job execution (when physical plan is split).

**Creator:** DAGScheduler in the Driver

**What:** Spark splits the job into stages based on shuffle boundaries.

A stage is a set of tasks that can be executed without shuffle.

### Stage Boundaries Occur When:

- You do a wide transformation (like `groupBy`, `reduceByKey`, or `join`)
- These require a shuffle — i.e., data needs to move across partitions.

### Example

```python
rdd.map(...).filter(...).groupByKey().mapValues(...)
```

Will be split into at least 2 stages: one before shuffle, one after shuffle.

### Internals

DAGScheduler walks through the RDD lineage, looks for shuffle dependencies, and splits stages accordingly.

---

## 5. Task Creation

**Created When:** After stages are created.

**Creator:** TaskScheduler

**What:** Each stage is divided into tasks, one per partition.

Tasks are the smallest unit of work sent to executors.

### Example

If a stage operates on an RDD with 100 partitions, Spark creates 100 tasks for that stage.

### Internals

- TaskScheduler submits these tasks to cluster manager (e.g., YARN, Kubernetes).
- Executors pull tasks from the cluster manager and run them.

---

## 6. Execution

- Executors execute the tasks in stages.
- Intermediate shuffle files are written to disk and fetched by next-stage tasks.
- Results of actions (like `collect()`) are sent back to the Driver.

---

## Summary Table

| Step | Created When | Created By | Purpose / Role |
|------|--------------|------------|----------------|
| Lineage Graph | During transformations | Driver (RDD API) | Lazily records computation steps |
| Logical Plan | On action trigger | Catalyst Optimizer | High-level representation of computation |
| Physical Plan | After logical optimization | Catalyst + SparkPlanner | Low-level executable plan |
| Stages | Before job starts execution | DAGScheduler | Groups of tasks without shuffles |
| Tasks | After stages are defined | TaskScheduler | Smallest unit of execution on executors |

---

## How It Shows in the Spark UI

| Component | Spark UI Location | Insights |
|-----------|-------------------|----------|
| Lineage DAG | Stages tab > DAG View | Shows dependencies between stages |
| Logical/Physical Plan | SQL tab | Shows detailed plan (if using DataFrame API) |
| Stages & Tasks | Stages tab | Stage-wise duration, task count, shuffle info |
| Task Execution | Executors tab | Per-task performance, memory usage, GC time |

---

## Interview Tips

- Mention that Spark defers execution until an action is triggered.
- Talk about Catalyst for optimization and Tungsten for codegen/execution engine.
- Emphasize wide vs narrow transformations in context of stages.
- Show understanding of fault tolerance via lineage and task-level parallelism.