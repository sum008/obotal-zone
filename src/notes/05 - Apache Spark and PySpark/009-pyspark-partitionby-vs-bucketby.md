---
type: study-topic
area: Data Engineering
topic: "Pyspark: PartitionBy VS BucketBy"
source_url: "https://chatgpt.com/share/6729987d-b7a4-8001-ac39-4dc1ac615df4"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: PartitionBy VS BucketBy

**Source:** https://chatgpt.com/share/6729987d-b7a4-8001-ac39-4dc1ac615df4

**Page title:** PartitionBy vs BucketBy

---

In PySpark, both `partitionBy` and `bucketBy` are used to organize and optimize the data storage, but they serve different purposes and have different characteristics:

### 1. partitionBy

**Purpose:** `partitionBy` is used to physically partition the data in directories based on the column values. It's a method that can be used when writing data to disk in formats like Parquet, ORC, or JSON.

**How It Works:** It creates sub-directories named after the unique values of the partitioning column(s). For example, if you partition a DataFrame by year, it will create directories like `year=2020`, `year=2021`, etc.

**Usage:** Primarily used when saving DataFrames to storage (like HDFS or local disk).

**Example:**

```python
df.write.partitionBy("year", "month").parquet("/path/to/output")
```

**Pros:** Improves data reading speed when filtering by the partitioned columns because it only reads relevant partitions.

**Cons:** Partitioning too many columns or having too many unique values can create too many small files (called small file problem).

### 2. bucketBy

**Purpose:** `bucketBy` is used for data bucketing, which splits the data into a fixed number of buckets based on the column values. This helps in optimizing join and aggregation operations.

**How It Works:** Bucketing distributes data based on a hash function applied to the bucket column(s) and a fixed number of buckets. Each bucket is stored in a separate file.

**Usage:** It requires saving data in tables like Hive tables, as it works well with managed data.

**Example:**

```python
df.write.bucketBy(10, "user_id").sortBy("timestamp").saveAsTable("bucketed_table")
```

**Pros:** Improves performance for joins when both DataFrames are bucketed on the same column with the same number of buckets.

**Cons:** Requires more setup (like Hive metastore) and is less flexible compared to partitioning.

**Key Differences**

| Feature | partitionBy | bucketBy |
| --- | --- | --- |
| Purpose | Organize data in sub-directories | Optimize join/aggregation operations |
| Method | Creates sub-directories based on column values | Distributes data based on hash function |
| Storage | Any file format (e.g., Parquet, JSON) | Requires table format (Hive/ORC) |
| File Structure | Files grouped by partition directory | Files split into a fixed number of buckets |
| Optimization | Speeds up filtering | Speeds up joins and aggregations |

**Use Case Example**

- Use `partitionBy` if you want to efficiently filter data based on columns (like filtering by year or region).
- Use `bucketBy` if you need faster joins between large tables on the same column (like joining two tables by `user_id`).

---

### How to Read partitionBy Data in PySpark

To read data that was saved using `partitionBy` in PySpark, you can simply use the `spark.read` method. PySpark will automatically recognize the partitioned structure and load the data accordingly.

#### 1. Writing Data with partitionBy

Suppose you have saved your data using `partitionBy`. Here's an example of how you might have done it:

```python
df.write.partitionBy("year", "month").parquet("/path/to/output")
```

This will create a directory structure like:

```
/path/to/output/
    └── year=2023/
        └── month=01/
            └── part-0000.parquet
        └── month=02/
            └── part-0001.parquet
    └── year=2024/
        └── month=03/
            └── part-0002.parquet
```

#### 2. Reading the Partitioned Data

To read this partitioned data, simply use the following code:

```python
df = spark.read.parquet("/path/to/output")
```

PySpark will automatically detect the partition columns (`year` and `month`) and include them in the DataFrame schema.

#### 3. Filtering Partitioned Data (Optional)

One of the benefits of partitioning is that you can efficiently filter the data using the partition columns without loading all files. For example:

```python
# Filtering the data for the year 2024 and month 03
filtered_df = spark.read.parquet("/path/to/output").filter("year = 2024 AND month = 3")
```

#### 4. Schema Information

The loaded DataFrame will automatically include the partition columns (`year` and `month`), so you don't need to specify them separately. You can view the schema using:

```python
df.printSchema()
```

This should display something like:

```
root
 |-- other_columns: <data type>
 |-- year: integer (nullable = true)
 |-- month: integer (nullable = true)
```

#### 5. Reading Other File Formats

If you saved the partitioned data in other formats (like CSV, ORC, JSON), the reading process is similar. Just replace `parquet` with the appropriate format, e.g., `spark.read.json("/path/to/output")`.

**Example with JSON:**

```python
# Saving partitioned data as JSON
df.write.partitionBy("year", "month").json("/path/to/output-json")

# Reading partitioned JSON data
df = spark.read.json("/path/to/output-json")
```

---

### How to Utilize bucketBy Data in Join Optimization

To utilize `bucketBy` data for join optimization in PySpark, you need to make sure that both datasets you plan to join are bucketed using the same column and the same number of buckets. This optimization works because PySpark can perform a more efficient shuffle-free join by directly matching the buckets between the datasets.

#### Step-by-Step Process

1. **Prepare DataFrames:** Create the two DataFrames you want to join.
2. **Bucket the DataFrames:** Save the DataFrames using `bucketBy` with the same column and number of buckets.
3. **Read the Bucketed Data:** Load the data back with `spark.read.table` and perform the join.
4. **Ensure Data is Saved in a Managed Table:** Use the Hive metastore to leverage the bucketing.

#### Code Example

**1. Creating and Bucketing DataFrames**

First, let's assume we have two DataFrames, `df1` and `df2`, which we want to join using the column `user_id`.

```python
# Creating example DataFrames
data1 = [(1, "Alice", 34), (2, "Bob", 45), (3, "Charlie", 29)]
data2 = [(1, "New York"), (2, "Los Angeles"), (3, "Chicago")]

# Creating DataFrames
df1 = spark.createDataFrame(data1, ["user_id", "name", "age"])
df2 = spark.createDataFrame(data2, ["user_id", "city"])

# Bucket the DataFrames - same number of buckets and column
# Writing DataFrames with bucketBy
df1.write.bucketBy(4, "user_id").sortBy("user_id").mode("overwrite").saveAsTable("bucketed_table1")
df2.write.bucketBy(4, "user_id").sortBy("user_id").mode("overwrite").saveAsTable("bucketed_table2")
```

In this example:

- `bucketBy(4, "user_id")` specifies that both `df1` and `df2` are bucketed by the column `user_id` into 4 buckets.
- `sortBy("user_id")` sorts the data within each bucket, which can further optimize some operations.

**2. Reading Bucketed Data**

To leverage the bucketing, you should load the data using `spark.read.table`. This allows Spark to recognize that the data is already bucketed.

```python
# Reading the bucketed tables
bucketed_df1 = spark.read.table("bucketed_table1")
bucketed_df2 = spark.read.table("bucketed_table2")
```

**3. Performing the Optimized Join**

Now you can perform a join operation, which will be optimized because both DataFrames are bucketed by the same column with the same number of buckets:

```python
# Perform the join - optimized because of bucketing
result = bucketed_df1.join(bucketed_df2, "user_id")

# Show the result
result.show()
```

#### Explanation of Optimization

- **Shuffle-Free Join:** Since both DataFrames are bucketed on the same column (`user_id`) and have the same number of buckets (4 in this example), Spark can avoid a costly shuffle operation. The join becomes more efficient because Spark only needs to match corresponding buckets from both DataFrames.
- **Sort Optimization:** If the data is sorted within each bucket using `sortBy`, this can help further optimize some operations like range queries.

#### Key Points

- Ensure the `bucketBy` column and number of buckets are the same for both DataFrames you plan to join.
- Use a compatible storage format (like Hive tables) to save the bucketed data, as `bucketBy` works best with tables.
- When reading bucketed data, use `spark.read.table` to let Spark know it's dealing with bucketed data.

#### Limitations

- Bucketing is most effective when the join involves large datasets.
- Requires more setup, especially if using managed tables with Hive.
- Not effective for every scenario — only beneficial when joining or aggregating by the bucketed column.

---

### Considerations for Number of Buckets

Choosing the right number of buckets is crucial when using `bucketBy` in PySpark because it directly impacts the performance and efficiency of operations like joins and aggregations.

#### 1. Data Volume

- **Larger Datasets:** If you have a large dataset, a higher number of buckets can help distribute the data more evenly across the cluster, reducing the size of each bucket and enabling parallelism.
- **Smaller Datasets:** For smaller datasets, a lower number of buckets is preferable because too many buckets might result in a lot of empty or sparsely filled buckets, causing inefficiencies.
- **Recommendation:** Choose a number that is proportional to the size of your data and the number of partitions you want to handle concurrently. A common heuristic is to start with `number of buckets ≈ number of partitions`.

#### 2. Cluster Size (Number of Executors)

The number of buckets should ideally be aligned with the number of executors or cores in your cluster to ensure maximum parallelism.

- If the number of buckets is too low compared to available resources, some executors might stay idle.
- If the number of buckets is too high, it can lead to resource contention and excessive task scheduling overhead.
- **Recommendation:** A good practice is to set the number of buckets close to a multiple of the total number of cores in your cluster.

#### 3. Future Data Growth

Consider the potential growth of your data. If you expect your data to grow significantly, it's better to choose a slightly higher number of buckets to accommodate future data sizes without requiring a re-bucketing.

Re-bucketing (changing the number of buckets after data is saved) requires reprocessing the entire dataset, which can be time-consuming.

**Recommendation:** Choose a number of buckets that can scale with future data increases.

#### 4. Bucketing Impact on Joins

Bucketing only optimizes joins if both datasets are bucketed by the same column and use the same number of buckets.

Mismatched bucket counts between two tables will force Spark to perform a full shuffle, eliminating the bucket optimization benefits.

**Recommendation:** Ensure that related datasets (those that will be joined together) use the same number of buckets.

#### 5. File Sizes and Small File Problem

The number of buckets affects the number of files generated. Too many buckets can lead to very small files, causing inefficiencies in Spark when reading the data (known as the small file problem).

Too few buckets can result in very large files that might not fit well into memory.

**Recommendation:** Aim for files of moderate size (100MB to 1GB each) by tuning the number of buckets according to the dataset size.

#### 6. Bucketing for Aggregations

If you plan to perform aggregations frequently on the bucketed column(s), the number of buckets can impact the performance.

More buckets allow aggregation tasks to be handled in parallel, but too many buckets might lead to diminishing returns due to overhead.

**Recommendation:** Balance the number of buckets to handle the load without causing excessive overhead.

#### 7. Skewed Data

If your data is skewed (i.e., some values in the bucketing column are much more frequent than others), increasing the number of buckets can help distribute the data more evenly.

However, if the skew is extreme, consider using a different strategy like salting (adding a random suffix to keys) to reduce the skew impact.

**Recommendation:** Perform data analysis to check for skew and adjust buckets accordingly.

#### Examples of Choosing Buckets

- **Cluster with 16 cores, handling a medium-sized dataset:** You might start with 16 or 32 buckets to fully utilize the parallelism.
- **Small dataset (~100MB), running on a local machine:** Use 4 or 8 buckets to avoid generating too many small files.
- **Large dataset (several terabytes), distributed across a 64-core cluster:** Start with 128 buckets to ensure parallel processing and to avoid creating oversized bucket files.

**Code Example for Setting the Number of Buckets:**

```python
# Example: Bucketing Data by user_id with 32 buckets
df.write.bucketBy(32, "user_id").sortBy("user_id").mode("overwrite").saveAsTable("bucketed_table")
```

#### Monitoring and Adjusting Buckets

- Monitor Spark job execution in the Spark UI to see if the chosen number of buckets leads to efficient task execution.
- Check file sizes and task distribution to make adjustments as needed.
- If performance is not optimal, consider increasing or decreasing the number of buckets and running benchmark tests.

Choosing the correct number of buckets is a balance between parallelism, file sizes, and expected data patterns. Fine-tuning might be necessary based on your specific workload and infrastructure.

---

### Storing Buckets Outside Hive Metastore

In PySpark, while `bucketBy` is most commonly associated with Hive tables (since Hive natively supports bucketing), there are other ways to store bucketed data, although with some limitations.

#### 1. Save as Parquet or ORC Format

PySpark allows you to save bucketed data in formats like Parquet or ORC without a Hive metastore, but these formats will not natively retain bucket metadata.

**How to Save:**

```python
df.write.bucketBy(4, "user_id").sortBy("user_id").mode("overwrite").parquet("/path/to/bucketed_data")
```

**Limitations:** Since Parquet (or ORC) files do not retain bucketing metadata, PySpark will not be able to recognize the bucketing structure directly when you reload the data. The bucketed layout will still exist physically, but Spark won't optimize joins automatically.

**Workaround:** You could manually partition your data to simulate bucketing behavior for certain optimizations, but this doesn't provide the same benefits as true bucketing.

#### 2. Using Delta Lake (with Manual Partitioning)

Delta Lake is an open-source storage layer that can be used with Apache Spark to bring ACID transactions to big data. While Delta Lake does not directly support `bucketBy`, you can partition the data to achieve similar benefits.

**How to Save:**

```python
df.write.format("delta").partitionBy("user_id").mode("overwrite").save("/path/to/delta_table")
```

**Limitations:** Delta Lake won't support true bucketing behavior. However, you can use `partitionBy` and ZORDER optimization to optimize performance on common filtering and join columns, though this is not the same as bucketing.

#### 3. Manually Managing Bucketing Files (Advanced)

You can create a custom logic to simulate bucketing using file-based partitioning. For example, write data to multiple directories based on a hash function, essentially mimicking the buckets.

**How to Save:**

```python
from pyspark.sql.functions import col, hash

# Divide data into buckets based on a hash function
df = df.withColumn("bucket_id", hash(col("user_id")) % 4)

# Save each bucket to a different directory
for i in range(4):
    df.filter(col("bucket_id") == i).write.mode("overwrite").parquet(f"/path/to/data_bucket_{i}")
```

**Limitations:** Spark will not natively recognize this structure as bucketing, so it won't be able to perform optimized joins. However, you could read each partition separately and manually manage the join logic if needed, though this is complex and typically not recommended.

#### 4. Data Lake Solutions (AWS Glue, Azure Data Lake, etc.)

Some data lakes, like AWS Glue or Azure Data Lake, provide additional metadata management and integration with Spark. While they don't offer native bucketing like Hive, they allow you to define schemas and metadata.

**Limitations:** Like Delta Lake, these solutions generally support partitioning but do not natively support bucketing. However, with careful partitioning, you can achieve some of the same optimizations.

#### 5. Save as JSON or CSV with Partitioning

While this approach is not typically recommended due to limitations in read performance and compression, you can save data in JSON or CSV format using `partitionBy` to organize files by columns.

**Example:**

```python
df.write.partitionBy("user_id").mode("overwrite").json("/path/to/json_data")
```

**Limitations:** JSON and CSV do not retain bucket metadata or offer efficient compression like Parquet or ORC. This approach is generally only suitable for small datasets or debugging.

#### Summary

Without Hive, bucketed data can still be saved to storage using Parquet, ORC, or Delta Lake with partitioning, but Spark will not natively recognize or utilize bucketing metadata for join optimizations in these formats. The closest alternatives for bucketing are to use partitioning and Delta Lake with ZORDER for query optimization, or to rely on file-based partitioning strategies for custom workflows.