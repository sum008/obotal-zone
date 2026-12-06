---
type: study-topic
area: Data Engineering
topic: "PySpark: DataFrame Execution Order In Depth"
source_url: "https://chatgpt.com/share/686b64e8-309c-800b-bad9-730739f3c8d9"
source_status: "incomplete source - reconstructed"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: DataFrame Execution Order In Depth

**Source:** https://chatgpt.com/share/686b64e8-309c-800b-bad9-730739f3c8d9

> **Note:** The original export failed to recover content. This document is reconstructed based on Spark's DataFrame execution model and patterns from similar study notes.

---

## DataFrame Execution Flow Overview

When you write PySpark DataFrame code, it goes through several phases before execution:

```
User Code (Transformations) → Lazy Evaluation → Lineage/DAG → Action Triggered → 
Logical Plan → Analyzed Logical Plan → Optimized Logical Plan → 
Physical Plan → Stage Creation → Task Creation → Execution
```

---

## 1. Lazy Evaluation and Transformations

DataFrame transformations are **lazy** - they don't execute immediately. Instead, they build up a lineage of operations.

### Transformation Types

| Type | Examples | Behavior |
|------|----------|----------|
| **Narrow** | `select`, `filter`, `withColumn`, `map` | No shuffle, one-to-one partition mapping |
| **Wide** | `groupBy`, `join`, `repartition`, `orderBy` | Requires shuffle, repartitions data |

### Example

```python
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("ExecutionOrderDemo").getOrCreate()

df = spark.read.parquet("/data/events")

# These transformations are LAZY - no execution happens yet
filtered = df.filter(F.col("event_type") == "purchase")
enriched = filtered.withColumn("revenue", F.col("quantity") * F.col("price"))
aggregated = enriched.groupBy("product_id").agg(F.sum("revenue").alias("total_revenue"))
```

At this point, **nothing has executed**. Spark has only recorded the lineage.

---

## 2. Action Triggers Execution

Actions are **eager** - they trigger the actual computation.

### Common Actions

| Category | Actions |
|----------|---------|
| **Output** | `show()`, `collect()`, `write.*` |
| **Aggregation** | `count()`, `first()`, `take()` |
| **Debugging** | `explain()`, `printSchema()` |
| **Conversion** | `toPandas()`, `toLocalIterator()` |

```python
# This ACTION triggers execution
result = aggregated.orderBy(F.desc("total_revenue")).show(10)
```

---

## 3. Logical Plan Creation

When an action is triggered, Catalyst creates the **Unresolved Logical Plan**.

### Unresolved Logical Plan
- Contains column names, table references as unresolved attributes
- No schema validation yet
- Just a tree of operations

### Analyzed Logical Plan
- Schema resolution using catalog
- Column names resolved to actual columns
- Type checking performed

### Optimized Logical Plan
Catalyst applies optimization rules:

| Rule | Description |
|------|-------------|
| **Predicate Pushdown** | Push filters to data source |
| **Projection Pruning** | Remove unused columns early |
| **Constant Folding** | Pre-compute constant expressions |
| **Predicate Reordering** | Apply selective filters first |
| **Join Reordering** | Reorder joins for optimal size |
| **Limit Pushdown** | Push limits down to reduce data |

### Viewing the Plans

```python
# Show all plans
aggregated.explain(mode="formatted")

# Or specific plans
print(aggregated._jdf.queryExecution().logical())           # Unresolved
print(aggregated._jdf.queryExecution().analyzed())          # Analyzed
print(aggregated._jdf.queryExecution().optimizedPlan())     # Optimized
print(aggregated._jdf.queryExecution().executedPlan())      # Physical
```

---

## 4. Physical Plan

The optimized logical plan is converted to one or more **Physical Plans** by SparkPlanner.

### Physical Operators

| Logical Operation | Physical Operators |
|-------------------|-------------------|
| Filter | `FilterExec` |
| Project | `ProjectExec` |
| Aggregation | `HashAggregateExec`, `SortAggregateExec` |
| Join | `BroadcastHashJoinExec`, `SortMergeJoinExec`, `ShuffleHashJoinExec` |
| Exchange | `ShuffleExchangeExec`, `BroadcastExchangeExec` |
| Sort | `SortExec` |
| File Scan | `FileSourceScanExec` |

### Join Strategy Selection

Catalyst chooses based on:
- Table sizes
- Join keys
- Available memory
- Configuration (`spark.sql.autoBroadcastJoinThreshold`, `spark.sql.join.preferSortMergeJoin`)

### Code Generation

If enabled (default), Tungsten generates **WholeStageCodegen** for:
- Filter + Project combinations
- Aggregations
- Joins

This compiles bytecode for the entire stage, avoiding interpreter overhead.

---

## 5. Stage Creation (DAGScheduler)

DAGScheduler splits the physical plan into **Stages** at shuffle boundaries.

### Stage Types

| Stage Type | Description | Example Operators |
|------------|-------------|-------------------|
| **ShuffleMapStage** | Produces shuffle output | `ShuffleExchangeExec` |
| **ResultStage** | Final stage, returns results | `CollectExec`, `SaveExec` |

### Shuffle Boundaries

A new stage starts when:
- Wide transformation (`groupBy`, `join`, `repartition`)
- `ShuffleExchangeExec` in physical plan
- Data must be redistributed across partitions

### Example Stage Breakdown

```python
df.filter(...).groupBy("key").agg(...).orderBy(...).show()
```

**Stage 1 (ShuffleMapStage):**
- Scan → Filter → HashAggregate (partial) → Shuffle Write

**Stage 2 (ResultStage):**
- Shuffle Read → HashAggregate (final) → Sort → Collect

---

## 6. Task Creation (TaskScheduler)

Each stage is divided into **Tasks** - one per partition.

### Task Properties

- **Task = Partition × Stage**
- Smallest unit of work
- Sent to executors for execution
- Includes serialized task binary (code + partition info)

### Partition Count

| Source | Partition Count |
|--------|-----------------|
| File read | Based on file size / `spark.sql.files.maxPartitionBytes` |
| `repartition(n)` | `n` |
| `coalesce(n)` | `n` (no shuffle if reducing) |
| Shuffle | `spark.sql.shuffle.partitions` (default 200) |
| Join output | Based on join strategy |

### Task Scheduling

```
TaskScheduler → Cluster Manager (YARN/K8s/Standalone) → Executors
```

Executors pull tasks, execute, report status.

---

## 7. Execution on Executors

### Task Execution Flow

1. **Deserialize** task binary
2. **Read input** (from shuffle, cache, or file)
3. **Process** through pipeline of operators
4. **Write output** (to shuffle, cache, or result)
5. **Report** metrics and completion

### Memory During Execution

| Memory Region | Used For |
|---------------|----------|
| **Execution Memory** | Shuffle buffers, sort buffers, join hash maps |
| **Storage Memory** | Cached DataFrames, broadcast variables |
| **User Memory** | UDFs, Python overhead, user objects |

### Shuffle Details

- **Map side:** Partition data by key, write to local disk
- **Reduce side:** Fetch shuffle blocks, merge, process
- **Spill:** If memory exceeded, spill to disk

---

## Complete Example with Plan Analysis

```python
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder \
    .appName("ExecutionOrderDemo") \
    .config("spark.sql.adaptive.enabled", "true") \
    .getOrCreate()

# Read
orders = spark.read.parquet("/data/orders")
customers = spark.read.parquet("/data/customers")

# Transformations (LAZY)
filtered_orders = orders.filter(F.col("status") == "completed")
joined = filtered_orders.join(customers, "customer_id")
aggregated = joined.groupBy("customer_id", "country") \
    .agg(F.sum("amount").alias("total_spent"),
         F.count("*").alias("order_count"))

# Action triggers execution
result = aggregated.orderBy(F.desc("total_spent")).limit(100).show()

# View execution plan
aggregated.explain(mode="formatted")
```

### Sample `explain()` Output

```
== Physical Plan ==
AdaptiveSparkPlan isFinalPlan=false
+- CollectLimit 100
   +- Sort [total_spent#45 DESC NULLS LAST], true, 0
      +- Exchange hashpartitioning(country#12, customer_id#11, 200), ENSURE_REQUIREMENTS
         +- HashAggregate(keys=[customer_id#11, country#12], functions=[sum(amount#14), count(1)])
            +- Exchange hashpartitioning(customer_id#11, country#12, 200), ENSURE_REQUIREMENTS
               +- *BroadcastHashJoin [customer_id#11], [customer_id#33], Inner, BuildRight
                  :- *Filter (status#13 = completed)
                  :  +- *FileScan parquet [customer_id#11,amount#14,status#13] ...
                  +- BroadcastExchange HashedRelationBroadcastMode(List(input[0, int, false]))
                     +- *FileScan parquet [customer_id#33,country#12] ...
```

---

## Key Takeaways

| Phase | Trigger | Key Component | Optimization |
|-------|---------|---------------|--------------|
| **Lineage** | Transformations | Driver | Lazy evaluation |
| **Logical Plan** | Action | Catalyst | Rule-based optimization |
| **Physical Plan** | Logical Plan | SparkPlanner | Cost-based join selection, codegen |
| **Stages** | Physical Plan | DAGScheduler | Shuffle boundaries |
| **Tasks** | Stages | TaskScheduler | One per partition |
| **Execution** | Tasks | Executors | Tungsten, memory management |

---

## Debugging Tips

1. **Use `explain()`** to see all plan stages
2. **Check Spark UI** - SQL tab for plans, Stages tab for DAG
3. **Look for:**
   - `PushedFilters` - predicate pushdown working
   - `BroadcastHashJoin` - small table broadcasted
   - `WholeStageCodegen` - Tungsten optimization active
   - `AQE` - Adaptive Query Execution adjusting plan at runtime
4. **Monitor shuffles** - large shuffle = performance bottleneck
5. **Check partition counts** - too few = underutilization, too many = overhead