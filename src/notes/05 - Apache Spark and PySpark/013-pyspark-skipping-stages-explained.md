---
type: study-topic
area: Data Engineering
topic: "Pyspark: Skipping Stages Explained"
source_url: "https://chatgpt.com/share/68611d18-c790-8001-989d-100ebebb8f6b"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: Skipping Stages Explained

**Source:** https://chatgpt.com/share/68611d18-c790-8001-989d-100ebebb8f6b

---

In Apache Spark, skipped stages in the Spark UI occur when certain stages in the job's Directed Acyclic Graph (DAG) do not need to be executed because their outputs are already available. Here are the common reasons for skipped stages:

## Common Reasons for Skipped Stages

### 1. Caching and Reuse of Results
If data from a previous stage has been cached or stored in memory, Spark can reuse these cached results instead of re-executing the entire stage. This avoids redundant computation and speeds up execution.

### 2. Stage Failure and Retry
When a task or stage fails and needs to be recomputed, Spark does not always rerun all previous stages. Instead, it uses the previously computed results (if available) for stages that were successfully completed, and only reruns the failed stages. If the task completes on retry, earlier stages will appear as skipped in the UI.

### 3. Speculative Execution
Spark might attempt speculative execution for slow tasks by launching additional copies on other nodes. If the original task completes successfully, speculative tasks are marked as skipped.

### 4. Lineage Optimization
For some transformations, Spark can optimize the DAG by skipping redundant stages. This is more likely if the logical plan of the job includes transformations that don't require a stage to run if certain RDDs or DataFrames have already been computed.

### 5. Job Optimizations and Data Locality
In some cases, Spark is able to optimize stages based on data locality and job scheduling decisions, which may result in some stages being skipped.

In summary, skipped stages generally indicate optimizations where Spark avoids unnecessary computation by reusing previously computed results, rerunning only failed or incomplete tasks, or utilizing cached data.

---

## Deep Dive: Lineage Optimization

### What is Lineage in Spark?

In Spark, lineage is the record of all transformations that produce a DataFrame or RDD. Spark keeps track of this lineage to recalculate lost data in case of failure, and also to optimize execution.

### When Can Spark Skip Stages Due to Lineage Optimization?

Spark can skip a stage if:
- The transformation is a narrow dependency (e.g., `map`, `filter`)
- The data doesn't require a shuffle
- The same computation has already been performed in a prior stage (or cached)

### Example Scenario: With Caching

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder.getOrCreate()

# Load data from disk
df = spark.read.csv("/path/to/file.csv", header=True, inferSchema=True)

# Apply transformations with caching
df_filtered = df.filter(df["age"] > 25).cache()
df_mapped = df_filtered.select("name", "age")

# First action - triggers execution and caches df_filtered
df_mapped.count()

# Second action - uses cached data, stages may be skipped!
df_filtered.show()
```

**What happens:**
1. The first action computes and stores `df_filtered` in memory
2. The second action reuses this cache, and Spark UI may show skipped stages

### Example Scenario: Without Caching

```python
df = spark.read.csv("data.csv", header=True)
df_filtered = df.filter(df["age"] > 25)
df_mapped = df_filtered.select("name", "age")

df_mapped.count()  # <-- Action 1
df_filtered.show() # <-- Action 2
```

**What happens:**
- Each action is a new job
- Spark will traverse the entire lineage starting from the source (read.csv) for each action
- So Spark will **NOT** skip stages, unless the intermediate results were cached

**Important:** Without cache/persist, Spark re-executes everything. This is the default behavior.

---

## Special Edge Case: Skipped Stages in Same Job DAG

In rare cases where multiple actions are triggered within the same job context, Spark may optimize the DAG and merge/reuse common stages across both actions. If executed as one job, Spark might skip recomputation of stages shared across both paths. However, in practice Spark often treats these as two separate actions (two jobs), and unless cached, Spark recomputes lineage for each.

---

## Why Do Skipped Stages Happen? (Summary)

The most common causes of skipped stages:

| Cause | Description |
|-------|-------------|
| **Cached/persisted data** | Re-executed jobs using cached data - stages skipped |
| **Speculative tasks or retries** | Task succeeded earlier, speculative copy marked skipped |
| **Failed stages reused** | Failed stages reused from earlier jobs |
| **Same job DAG optimization** | Multiple actions in same job where Spark avoids recomputation (rare) |

---

## Final Verdict

| Condition | Will Spark Skip Stages? |
|-----------|------------------------|
| No caching, separate actions | ❌ No (Spark recomputes) |
| With caching/persist | ✅ Yes (stages skipped) |
| Same transformation reused in same job | ✅ Possibly (depends on Spark version/optimizer) |

**Key Takeaway:** You must explicitly cache/persist DataFrames/RDDs if you want to reuse intermediate results and have stages skipped. Without caching, Spark re-computes the entire lineage every time an action is invoked.