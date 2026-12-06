---
type: study-topic
area: Data Engineering
topic: "PySpark: repartitionByRange (Range Partition)"
source_url: "https://chatgpt.com/share/68b82f3f-76a4-800b-bc7d-0350e7ea57d4"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: repartitionByRange (Range Partition)

**Source:** https://chatgpt.com/share/68b82f3f-76a4-800b-bc7d-0350e7ea57d4

---

## What is `repartitionByRange`?

In PySpark, `repartitionByRange` is a method used to redistribute (shuffle) data across partitions based on range boundaries of one or more columns.

- Ensures rows with similar column values end up in the same partition
- Useful for range-based processing (sorting, range joins, window operations)
- Unlike `repartition(numPartitions)` (hash-based random distribution), `repartitionByRange` guarantees ordered partitioning

---

## Syntax

```python
DataFrame.repartitionByRange(numPartitions, *cols)
```

- **numPartitions**: number of output partitions
- **cols**: one or more columns (with optional ascending/descending order) to determine partition ranges

---

## Examples

### Example 1: Simple Range Partitioning

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("RepartitionExample").getOrCreate()

data = [(1, "A"), (2, "B"), (3, "C"), (10, "D"), (20, "E"), (30, "F")]
df = spark.createDataFrame(data, ["id", "value"])

# Range partitioning on 'id'
df_range = df.repartitionByRange(3, "id")

print("Partitions:", df_range.rdd.getNumPartitions())
df_range.explain(True)
```

**Result:** Creates 3 partitions with ranges like:
- Partition 0: ids [1, 2, 3]
- Partition 1: ids [10, 20]
- Partition 2: ids [30]

### Example 2: Multiple Columns

```python
df_range2 = df.repartitionByRange(2, "value", "id")
```

Spark considers `value` first, then breaks ties with `id` when deciding partition ranges.

### Example 3: Sorting + Range Partitioning

```python
from pyspark.sql.functions import col

df_sorted = df.repartitionByRange(2, col("id").asc()).sortWithinPartitions("id")
df_sorted.show()
```

- `repartitionByRange` ensures each partition contains a range of `id` values
- `sortWithinPartitions` sorts inside each partition → locally sorted data
- Useful for efficient range joins and window functions

---

## When to Use `repartitionByRange`

| Use Case | Description |
|----------|-------------|
| **Range Joins** | Join on range conditions (e.g., `df1.age BETWEEN df2.min_age AND df2.max_age`) |
| **Bucketing-like Behavior** | Deterministic partitioning by column without writing to bucketed tables |
| **Order-sensitive Operations** | `orderBy`, `rank`, `row_number` with window functions |
| **Data Skew Handling** | Spreads similar values across defined ranges (vs hash which may concentrate them) |

---

## Scenario 1: Range Join Optimization

```python
customers_range = customers.repartitionByRange(10, "age")
offers_range = offers.repartitionByRange(10, "min_age")

# Join on age range
result = customers_range.join(
    offers_range,
    (customers_range.age >= offers_range.min_age) &
    (customers_range.age <= offers_range.max_age)
)
```

Since both are range partitioned, Spark minimizes shuffle.

---

## Scenario 2: Sorting for ETL Pipelines

```python
df.repartitionByRange(50, "event_date") \
  .sortWithinPartitions("event_date") \
  .write \
  .mode("overwrite") \
  .parquet("s3://bucket/sorted_events/")
```

- Each partition covers a date range
- Downstream queries can prune partitions efficiently

---

## Key Differences vs Other Partitioning Methods

| Method | Distribution | Use Case |
|--------|--------------|----------|
| `repartition(n)` | Random (hash partitioning) | General parallelism |
| `repartitionByRange(n, col)` | Based on column ranges | Range joins, sorting |
| `coalesce(n)` | Narrow dependency (no shuffle) | Reduce partitions efficiently |

---

## Intuition: Before vs After `repartitionByRange`

### Input Data

| id | name | age |
|----|------|-----|
| 1 | A | 18 |
| 2 | B | 21 |
| 3 | C | 25 |
| 4 | D | 30 |
| 5 | E | 35 |
| 6 | F | 40 |
| 7 | G | 50 |
| 8 | H | 60 |

### After `repartition(3)` (Hash-based)

```
Partition 0: {id 1 (18), id 6 (40), id 8 (60)}
Partition 1: {id 2 (21), id 4 (30), id 7 (50)}
Partition 2: {id 3 (25), id 5 (35)}
```
- Values scattered randomly
- Sorting later requires another full shuffle

### After `repartitionByRange(3, "age")`

```
Partition 0: {id 1 (18), id 2 (21), id 3 (25)}      # ages <= 25
Partition 1: {id 4 (30), id 5 (35), id 6 (40)}      # ages 26-40
Partition 2: {id 7 (50), id 8 (60)}                  # ages > 40
```

- Each partition contains continuous range of ages
- `sortWithinPartitions("age")` makes partitions locally sorted
- Scan for age between 20-40 only touches Partition 0 and 1

---

## How It Works Internally

### Step 1: Sampling to Estimate Ranges

Spark samples data (not full scan) to guess min/max values and distribution.

```python
# Controlled by:
spark.sql.execution.rangeExchange.sampleSizePerPartition  # default = 20 per partition
```

Example: For age column in 1M rows, Spark samples → finds range [18, 60] → divides into N ranges.

### Step 2: Driver Computes Partition Boundaries

Driver uses `RangePartitioner` to compute cut points from sorted samples.

Example with 3 partitions:
```
Partition 0: up to 25
Partition 1: 26–40
Partition 2: 41–60
```

### Step 3: Broadcast Boundaries to Executors

Driver broadcasts the `RangePartitioner` (with cut points) to all executors.

### Step 4: Executors Tag Rows & Shuffle

Each executor:
1. Processes its input split
2. For every row, compares column value against cut points
3. Assigns a partition ID
4. Shuffle moves rows to the executor responsible for that partition

### Step 5: Tasks Process Range-Partitioned Data

Spark launches one task per partition. Each task works only on its range slice.

---

## Verifying with `glom()`

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder.master("local[*]").appName("RepartitionByRangeDemo").getOrCreate()

data = [(1, "A", 18), (2, "B", 21), (3, "C", 25),
        (4, "D", 30), (5, "E", 35), (6, "F", 40),
        (7, "G", 50), (8, "H", 60)]

df = spark.createDataFrame(data, ["id", "name", "age"])

# Default partitioning
print("Default:", df.rdd.glom().collect())
# [[(1,'A',18),(2,'B',21),(3,'C',25),(4,'D',30),(5,'E',35),(6,'F',40),(7,'G',50),(8,'H',60)]]

# Random repartition(3)
df_random = df.repartition(3)
print("Random:", df_random.rdd.glom().collect())
# [[(1,'A',18),(6,'F',40),(8,'H',60)], [(2,'B',21),(4,'D',30),(7,'G',50)], [(3,'C',25),(5,'E',35)]]

# Range partitioning
df_range = df.repartitionByRange(3, "age")
print("Range:", df_range.rdd.glom().collect())
# [[(1,'A',18),(2,'B',21),(3,'C',25)], [(4,'D',30),(5,'E',35),(6,'F',40)], [(7,'G',50),(8,'H',60)]]

# Sorted within partitions
df_sorted = df.repartitionByRange(3, "age").sortWithinPartitions("age")
print("Sorted:", df_sorted.rdd.glom().collect())
```

---

## RangePartitioner: How Boundaries Are Calculated

### Process

1. **Sampling**: Each input partition takes ~20 samples (configurable)
2. **Sorting**: All samples collected at driver and sorted
3. **Dividing**: Sorted list split into N buckets of equal size
4. **Cut Points**: Selected from sorted samples to create balanced partitions

### Example

With 1M rows, ages 10-90, 3 partitions, 4000 samples:
```
Sorted samples: [12, 15, 18, 20, 22, 25, 30, 35, 37, 40, 50, 55, 60, 70, 80, 85]

Divided into 3:
P0: up to 30
P1: 31-60
P2: >60
```

### Why Sampling? (Not Just Min/Max)

If Spark only used min/max:
```
P0: 10-36
P1: 37-63
P2: 64-90
```

**Problem**: If data is skewed (e.g., 90% of rows have age=30), one partition becomes huge.

**Sampling catches distribution** → makes partition sizes balanced.

### Tunable Parameter

```bash
spark.sql.execution.rangeExchange.sampleSizePerPartition=20  # default, increase for skewed data
```

---

## Summary

- **`repartitionByRange`** = range-aware partitioning (shuffle + cut by value ranges)
- **`repartition`** = shuffle + random buckets (parallelism only)
- **Driver** computes boundaries from samples, broadcasts to executors
- **Executors** tag rows with partition IDs, shuffle redistributes
- **Use for**: range joins, sorted writes, window functions, skew mitigation
- **Pair with** `sortWithinPartitions` for locally sorted partitions