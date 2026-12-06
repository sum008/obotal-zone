---
type: study-topic
area: Data Engineering
topic: "PySpark: CTE Example with Physical Plan Explained"
source_url: "https://chatgpt.com/share/67299d67-7214-8001-8e6e-68fa6364334b"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: CTE Example with Physical Plan Explained

**Source:** https://chatgpt.com/share/67299d67-7214-8001-8e6e-68fa6364334b

---

Here's an example using PySpark's SQL functionality with a CTE (Common Table Expression). Let's create a dataset in PySpark, register it as a temporary SQL view, and then run a SQL query on it using a CTE.

## Step 1: Create the Dataset

```python
from pyspark.sql import SparkSession
from pyspark.sql import Row

# Initialize SparkSession
spark = SparkSession.builder.appName("PySpark CTE Example").getOrCreate()

# Create a sample dataset
data = [
    Row(id=1, name="Alice", age=25, department="HR", salary=5000),
    Row(id=2, name="Bob", age=30, department="Finance", salary=6000),
    Row(id=3, name="Charlie", age=35, department="IT", salary=7000),
    Row(id=4, name="David", age=40, department="Finance", salary=8000),
    Row(id=5, name="Eve", age=45, department="HR", salary=9000),
    Row(id=6, name="Frank", age=50, department="IT", salary=10000)
]

# Convert to DataFrame
df = spark.createDataFrame(data)

# Register the DataFrame as a temporary SQL view
df.createOrReplaceTempView("employees")
```

## Step 2: Use a CTE in a SQL Query

Now, let's write a SQL query with a CTE to find the average salary by department and filter departments with an average salary above 6000.

```python
query = """
WITH avg_salary AS (
    SELECT department, AVG(salary) AS avg_salary
    FROM employees
    GROUP BY department
)
SELECT department, avg_salary
FROM avg_salary
WHERE avg_salary > 6000
"""

# Run the SQL query
result = spark.sql(query)
result.show()
```

### Explanation

- The `avg_salary` CTE calculates the average salary per department.
- The main query filters out departments where the average salary is greater than 6000.

### Expected Output

```
+-----------+----------+
| department|avg_salary|
+-----------+----------+
|     Finance|   7000.0|
|         IT |   8500.0|
+-----------+----------+
```

This demonstrates how to use CTEs with PySpark SQL queries.

---

## Execution Plan Analysis

Here's the physical plan for the above query:

```
== Physical Plan ==

AdaptiveSparkPlan (16)
+- == Final Plan ==
   ResultQueryStage (10), Statistics(sizeInBytes=288.0 B, rowCount=6, ColumnStat: N/A, isRuntime=true)
   +- * Project (9)
      +- * Filter (8)
         +- * HashAggregate (7)
            +- AQEShuffleRead (6)
               +- ShuffleQueryStage (5), Statistics(sizeInBytes=240.0 B, rowCount=6, ColumnStat: N/A, isRuntime=true)
                  +- Exchange (4)
                     +- * HashAggregate (3)
                        +- * Project (2)
                           +- * Scan ExistingRDD (1)
+- == Initial Plan ==

   CollectLimit (15)
   +- Project (14)
      +- Filter (13)
         +- HashAggregate (12)
            +- Exchange (11)
               +- HashAggregate (3)
                  +- Project (2)
                     +- Scan ExistingRDD (1)
```

### Execution Plan Stages Explained

| Stage | Operation | Description |
|-------|-----------|-------------|
| 1 | Scan ExistingRDD | Reads data from the existing DataFrame (employees). Output: [id, name, age, department, salary] |
| 2 | Project | Selects only required columns (department, salary) to reduce data |
| 3 | HashAggregate (Partial) | Performs partial aggregation: computes sum and count of salaries per department |
| 4 | Exchange | Shuffles data based on department using hash partitioning (200 partitions) |
| 5 | ShuffleQueryStage | Spark performs shuffle query stage; enables Adaptive Query Execution (AQE) |
| 6 | AQEShuffleRead | Coalesces partitions if AQE enabled, optimizing data layout |
| 7 | HashAggregate (Final) | Completes average calculation by merging partial sums and counts |
| 8 | Filter | Filters departments where avg_salary > 6000 |
| 9 | Project | Final column selection and formatting |
| 10 | ResultQueryStage | Prepares final result for output |

### Key Optimization Techniques

| Technique | Benefit |
|-----------|---------|
| **Partial Aggregation** | Reduces shuffle volume by performing local aggregation first |
| **Hash Partitioning** | Ensures data with same key goes to same partition |
| **Adaptive Query Execution (AQE)** | Dynamically adjusts shuffle partitions based on actual data sizes |

---

## Understanding ENSURE_REQUIREMENTS

In Spark, `ENSURE_REQUIREMENTS` appears in the Exchange operation. It ensures that data is correctly distributed across partitions to satisfy downstream operation requirements (e.g., grouping or joining).

### Where It Appears

```
Exchange (Stage 4 and Stage 11)
Input: [department#5, sum#24, count#25L]
Arguments: hashpartitioning(department#5, 200), ENSURE_REQUIREMENTS
```

This means Spark uses hash partitioning on the `department` column to guarantee each department's data is grouped on the same worker node—necessary for the subsequent `HashAggregate` operation.

### Why It's Important

When Spark processes data, operations like aggregations and joins require specific data locality. `ENSURE_REQUIREMENTS` reshuffles data to meet these needs, ensuring correctness. It appears twice in the plan (Stages 4 and 11), both ensuring department-based hash partitioning aligns data for aggregations.

---

## Does ENSURE_REQUIREMENTS Move Entire Data? Is It Costly?

### 1. Does It Move Data After a Previous Shuffle?

If data is already partitioned according to downstream requirements, Spark avoids additional shuffles. However, if partitioning doesn't match exactly, Spark triggers a new shuffle—potentially moving large volumes of data.

Adaptive Query Execution (AQE) can optimize partition counts or reuse partitions, but a mismatch in partitioning requirements still necessitates a shuffle.

### 2. Why Is Shuffling Costly?

| Cost Factor | Description |
|-------------|-------------|
| **Network Transfer** | Data moves between nodes—slow and network-intensive |
| **Serialization/Deserialization** | CPU overhead for data conversion during transfer |
| **Disk I/O** | Shuffle data spills to disk when memory is insufficient |

### 3. Strategies to Reduce or Avoid ENSURE_REQUIREMENTS

| Strategy | Description |
|----------|-------------|
| **Pre-partition Data** | Use `.repartition("department")` or `.coalesce()` early if you know grouping/join keys |
| **Broadcast Join** | For large + small dataset joins, broadcast the smaller dataset to avoid shuffling the large one |
| **Cache Partitioned Data** | Cache after initial repartition for reuse across stages: `df.repartition("department").cache()` |
| **Enable AQE** | Spark's AQE dynamically coalesces small partitions or avoids shuffles when partition compatibility is detected |

### 4. Is It Unavoidable?

Sometimes yes—for correctness:

- **Aggregation by Key**: `groupBy` requires all data for a key on the same partition
- **Joins on Different Partitions**: Datasets not partitioned the same way on join key must be shuffled

**Summary**: `ENSURE_REQUIREMENTS` is often necessary for correctness in distributed computing. Strategic partitioning, broadcasting, and caching can reduce its frequency and impact.

---

## What Does "Partitioning Doesn't Match Requirements Exactly" Mean?

Partitioning "matches" when:

1. **Keys Are Aligned**: Data is partitioned by the same key(s) required by the operation (e.g., `groupBy("department")` needs data partitioned by department)
2. **Partitioning Scheme Compatibility**: Same partitioning scheme (hash/range) with same number of partitions

### Example Scenarios

#### Example 1: GroupBy with Different Partitioning

```python
df.repartition("age")              # Current partitioning by 'age'
df.groupBy("department").avg("salary")  # Aggregation by 'department'
```

Data must be repartitioned by `department` to ensure all rows with same department are on same partition. Spark shuffles to match the new requirement.

#### Example 2: Join with Different Partitioning

```python
df1 = df1.repartition("id")              # Partitioned by 'id'
df2 = df2.repartition("department")      # Partitioned by 'department'
result = df1.join(df2, "department")     # Joining on 'department'
```

Spark shuffles `df1` to match `df2`'s department partitioning (or vice versa) for the join.

#### Example 3: Different Partition Counts

```python
df1 = df1.repartition(100, "department")  # 100 partitions
df2 = df2.repartition(200, "department")  # 200 partitions
result = df1.join(df2, "department")
```

Even with same key, different partition counts (100 vs 200) trigger a shuffle to align partitions.

### Why Matching Matters

When data isn't partitioned as required, `ENSURE_REQUIREMENTS` repartitions/shuffles to align with operation needs. This guarantees operations like `groupBy` and `join` work correctly by ensuring related data co-locates on the same partition, minimizing skew and optimizing locality.