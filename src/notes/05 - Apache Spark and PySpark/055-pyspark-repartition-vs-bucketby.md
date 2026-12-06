---
type: study-topic
area: Data Engineering
topic: "PySpark: Repartition vs BucketBy"
source_url: "https://chatgpt.com/share/684797fb-3b44-8001-b6c2-f5c705f6fd6e"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Repartition vs BucketBy

**Source:** https://chatgpt.com/share/684797fb-3b44-8001-b6c2-f5c705f6fd6e

---

## Summary: repartition() vs bucketBy()

| Feature | repartition() | bucketBy() |
|---------|---------------|------------|
| Used in | Transformations during runtime | Write time optimization |
| When it takes effect | At runtime | At the time of writing (e.g., `write.bucketBy(...)`) |
| Applies to | Data in memory | Data being written to disk (e.g., in Parquet format) |
| Primary purpose | Optimize shuffling, parallelism, and partitioning during computation | Optimize joins, reads, and data skipping |
| Shuffle involved | Yes (costly) | Yes (during write) |
| Supported formats | N/A | Only a few (e.g., ORC, not Parquet directly for bucket) |
| Helps with join? | Yes (if same partitioning) | Yes (if both sides are bucketed on same keys and num buckets) |

---

## 1. repartition() – Runtime Partitioning

### What it is

`repartition(n)` reshuffles the data into `n` partitions. You can also use `repartition(col)` to partition data based on a column (hash partitioning).

### Why/When to use

- To increase or decrease the number of partitions for parallelism.
- Before expensive operations like joins, `groupBy`, write, etc., to balance data across executors.
- To partition data in memory for better load distribution.

### Example

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("RepartitionExample").getOrCreate()

df = spark.read.csv("people.csv", header=True, inferSchema=True)

# Repartition into 8 partitions based on 'city' column
df_repartitioned = df.repartition(8, "city")

# Now, let's write it to disk (but repartitioning has already taken place in memory)
df_repartitioned.write.parquet("output/repartitioned_people")
```

This affects runtime memory layout. You'll see partitions reshuffled across the cluster.

---

## 2. bucketBy() – Storage-time Bucketing

### What it is

Bucketing groups data into a fixed number of buckets using a hash function on a column. It's used when writing data to disk.

### Why/When to use

- To optimize joins with other bucketed tables on the same keys and number of buckets.
- To reduce shuffle during queries.
- To enable faster queries (especially when using Hive table format or Spark SQL on bucketed sources).

### Important Limitations

- `bucketBy()` only works when writing to disk using `.saveAsTable()` or `.insertInto()`.
- Format must support bucketing (like ORC, Hive, or Delta with restrictions).
- Parquet doesn't support bucketing natively without extra config.

### Example

```python
df = spark.read.csv("people.csv", header=True, inferSchema=True)

# Bucket by 10 buckets on 'city' column
df.write.bucketBy(10, "city") \
    .sortBy("city") \
    .saveAsTable("bucketed_people")
```

Now, if another table is also bucketed by city in 10 buckets, joins on city will avoid a shuffle.

---

## Comparison in Join Scenario

### Without any optimization

```python
df1.join(df2, "city")  # causes shuffle
```

### With repartition()

```python
df1 = df1.repartition("city")
df2 = df2.repartition("city")

df1.join(df2, "city")  # reduced shuffle if both side repartitioned
```

### With bucketBy()

```python
# Write both tables with bucketing
df1.write.bucketBy(10, "city").saveAsTable("df1_bucketed")
df2.write.bucketBy(10, "city").saveAsTable("df2_bucketed")

# Now, Spark can do bucketed join if configured
spark.sql("""
    SELECT *
    FROM df1_bucketed a
    JOIN df2_bucketed b
    ON a.city = b.city
""")
```

---

## When to Use What?

| Scenario | Use repartition() | Use bucketBy() |
|----------|-------------------|----------------|
| You're joining two DataFrames in-memory during a job | ✅ Yes | ❌ No |
| You're writing tables to disk for future optimized queries | ❌ Not needed | ✅ Yes |
| You want to control number of partitions for performance tuning | ✅ Yes | ❌ No |
| You need to ensure co-location of related data in storage (for Hive-style queries) | ❌ No | ✅ Yes |

---

## Key Takeaways

- Use **repartition()** for runtime optimization — balance workload, reduce skew, or prepare data for efficient joins.
- Use **bucketBy()** for persistent optimization — enable efficient joins, filters, or `groupBy` on pre-bucketed data.
- They are not interchangeable, but complementary.

---

## Complete Code Example

### Setup Spark

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder \
    .appName("Repartition vs BucketBy Demo") \
    .enableHiveSupport() \  # Required for bucketBy + saveAsTable
    .getOrCreate()
```

### Sample Data

```python
data = [
    ("Alice", "Mumbai", 34),
    ("Bob", "Delhi", 28),
    ("Charlie", "Mumbai", 25),
    ("David", "Bangalore", 40),
    ("Eve", "Delhi", 30),
    ("Frank", "Mumbai", 45),
    ("Grace", "Bangalore", 33),
    ("Heidi", "Delhi", 29)
]

columns = ["name", "city", "age"]

df = spark.createDataFrame(data, columns)
df.show()
```

### Part 1: Using repartition()

```python
# Repartition based on 'city'
df_repartitioned = df.repartition(3, "city")

# Inspect partition count
print("Repartitioned Count:", df_repartitioned.rdd.getNumPartitions())

# Now perform a transformation, e.g., groupBy
result = df_repartitioned.groupBy("city").count()
result.show()
```

You'll see that Spark shuffles data to make sure rows with same city land in same partition.

### Part 2: Using bucketBy() (for writing)

For `bucketBy()` to work, we need to use `.saveAsTable()` or `.insertInto()`.

```python
# Save as a bucketed table
df.write \
    .bucketBy(4, "city") \
    .sortBy("city") \
    .mode("overwrite") \
    .saveAsTable("bucketed_people")
```

You can now run queries on this Hive table:

```python
bucketed = spark.table("bucketed_people")
bucketed.groupBy("city").count().show()
```

### Join Scenario: Bucketed Join

Let's create another small table, bucketed the same way:

```python
df2 = spark.createDataFrame([
    ("Mumbai", "MH"),
    ("Delhi", "DL"),
    ("Bangalore", "KA")
], ["city", "state_code"])
```

```python
df2.write \
    .bucketBy(4, "city") \
    .sortBy("city") \
    .mode("overwrite") \
    .saveAsTable("bucketed_city_codes")
```

Now join the two bucketed tables:

```python
joined = spark.sql("""
    SELECT p.name, p.city, c.state_code
    FROM bucketed_people p
    JOIN bucketed_city_codes c
    ON p.city = c.city
""")
joined.show()
```

This join will be optimized (no shuffle) if bucketing and number of buckets match.

### Summary in Code

| Operation | What it does | Behavior |
|-----------|--------------|----------|
| `repartition(3, "city")` | Redistributes in memory across 3 partitions based on city | Shuffles now |
| `bucketBy(4, "city") + saveAsTable` | Writes data to disk using bucketed hash on city | Shuffle at write, persistent layout |
| Join on bucketed tables | Optimized join if buckets match | Shuffle-free join |