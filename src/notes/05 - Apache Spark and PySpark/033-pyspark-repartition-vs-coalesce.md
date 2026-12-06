---
type: study-topic
area: Data Engineering
topic: "Pyspark: repartition VS coalesce"
source_url: "https://chatgpt.com/share/68640161-1f70-800b-9f10-ddb1edad050f"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: repartition VS coalesce

**Source:** https://chatgpt.com/share/68640161-1f70-800b-9f10-ddb1edad050f

---

In PySpark, `repartition` and `coalesce` are both methods to change the number of partitions in a dataset, but they behave very differently under the hood and are optimized for different scenarios. Here's a breakdown:

## 1. What is Partitioning, and Why Do We Use It?

Imagine you have a huge dataset – say, millions of records. Instead of storing it all in one big file, it's divided into smaller chunks called partitions. These partitions allow Spark to distribute the data across many nodes (machines) in a cluster, enabling parallel processing. The more partitions, the finer the parallelism, but at the cost of potential overhead in managing those partitions.

Now, in certain situations, you may want to adjust the number of partitions:

- When you want more parallelism (e.g., to distribute a heavy workload better across machines).
- When you want fewer partitions (e.g., to optimize for a task that doesn't need as much parallelism, like writing data to a single output file).

## 2. The Difference Between repartition and coalesce

- **repartition(n)**: This method creates exactly `n` partitions, whether it's increasing or decreasing the current number of partitions. It always involves shuffling all data across the network to create a new partition distribution, which can be expensive.
- **coalesce(n)**: This method reduces the number of partitions without a full shuffle, only if `n` is less than the current partition count. It's optimized for reducing partitions without the overhead of redistributing all the data, making it faster and more efficient than `repartition` for certain tasks.

## 3. How repartition Works Internally

When you call `repartition`, Spark performs a full shuffle of the data. Think of it as everyone in a large crowd of people shuffling around until they're evenly spread out in new groups. Every record in the dataset might get moved to a new partition, which ensures that the data is balanced across all the new partitions.

For example, if you have 10 partitions and call `repartition(20)`, Spark will:

- Redistribute all data across 20 partitions,
- Ensure that each partition has roughly the same amount of data,
- Allow for even parallelism in subsequent processing.

However, shuffling all data across the network is expensive in terms of time and resources, especially when working with large datasets.

## 4. How coalesce Works Internally

`coalesce`, on the other hand, is optimized for reducing the number of partitions without a full shuffle. Let's say you have 10 partitions and call `coalesce(5)`. Here's how it works internally:

- **No Shuffle if Avoidable**: Spark tries to avoid moving data between partitions. Instead, it combines partitions locally. It looks for nearby partitions that can be merged without needing to transfer data over the network. For example, partition 1 might be merged with partition 2, partition 3 with partition 4, and so on, reducing the total to 5 partitions.
- **Partial Shuffle in Edge Cases**: Sometimes, Spark will still need to shuffle some data to balance out the partition sizes. But in general, `coalesce` will avoid shuffling as much as possible, making it significantly faster than `repartition` for reducing partition counts.

This is why `coalesce` is ideal when reducing partition counts in cases where you don't require perfectly balanced partitions, as it skips the heavy cost of shuffling.

## 5. When is coalesce Faster Than repartition?

`coalesce` is faster than `repartition` when:

- You are reducing the number of partitions. Since `coalesce` doesn't shuffle data unless it has to, it's much quicker for this task than `repartition`, which always shuffles.
- Balanced partition sizes are not a strict requirement. If some partitions are larger than others, and you're okay with this imbalance, `coalesce` is ideal.

**Example:**

```python
rdd = sc.parallelize(range(1000), 10)  # 10 partitions
smaller_rdd = rdd.coalesce(5)  # Coalesce to 5 partitions without a shuffle
```

## 6. When is repartition Faster Than coalesce?

`repartition` is the better choice when:

- You need to increase the number of partitions. Since `coalesce` is only designed for reducing partition counts, `repartition` is the method of choice for adding more partitions.
- Evenly sized partitions are necessary. If a downstream task depends on balanced data distribution (e.g., machine learning algorithms, which often perform better with balanced datasets), `repartition` ensures each partition has a similar load.

**Example:**

```python
rdd = sc.parallelize(range(1000), 5)  # 5 partitions
larger_rdd = rdd.repartition(10)  # Repartition to 10 partitions with a full shuffle
```

## 7. Summary: Key Differences and When to Use Each

| Aspect | repartition | coalesce |
| --- | --- | --- |
| Use Case | Increase or decrease partitions | Decrease partitions only |
| Shuffling | Full shuffle | Avoids shuffle if possible |
| Speed | Slower due to shuffle | Faster without shuffle |
| Data Balance | Balanced partitions | May result in uneven partitions |
| Best Scenario | When adding partitions or needing balance | When reducing partitions efficiently |

## Conclusion

- Use `coalesce` to reduce the number of partitions without worrying about perfectly even data distribution. It's generally faster and more efficient for reducing partitions.
- Use `repartition` if you need to increase the number of partitions or ensure that each partition is equally sized, as it performs a full shuffle that balances the data.

---

## When Does coalesce Incur a Shuffle?

By default, `coalesce` avoids a shuffle by collapsing partitions locally — it maps multiple input partitions into fewer output partitions without moving data between executors. However, you can explicitly instruct Spark to perform a shuffle with `coalesce` by using the `shuffle` flag:

```python
coalesce(numPartitions, shuffle=True)
```

When `shuffle=True`, Spark performs a full shuffle of the data, just like `repartition` would, allowing for better load balancing across the new partitions.

But there are scenarios where `coalesce` incurs a shuffle even without `shuffle=True`:

### Scenario Where Coalesce Incurs a Shuffle (Even If Not Requested)

If your RDD or DataFrame has highly skewed partitions (i.e., some partitions have much more data than others), and Spark cannot collapse partitions locally in a balanced way, it may decide to shuffle anyway to avoid creating hot spots (overloaded partitions).

Another scenario:

**Scenario**: You've just done a wide transformation (like `groupBy`, `join`, or aggregation), and then `coalesce`.

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("CoalesceExample").getOrCreate()

df = spark.range(0, 10_000_000, 1, numPartitions=200)  # 200 partitions

# Perform a wide transformation (which already caused a shuffle)
df_grouped = df.groupBy((df["id"] % 10).alias("mod")).count()

# Now coalesce it down to a smaller number of partitions
df_final = df_grouped.coalesce(5)
```

Under the hood, `df_grouped` already incurred a shuffle because `groupBy` is a wide transformation (requiring data movement across partitions).

Now, when you apply `coalesce(5)`, Spark may not be able to efficiently collapse partitions without another shuffle because the upstream shuffle already broke locality — meaning, related data is now spread across executors arbitrarily.

If the number of output partitions (5 in this case) doesn't map well onto the shuffled data's existing partitioning structure, Spark may do another shuffle or partial shuffle to coalesce data meaningfully — even though `shuffle=False` by default.

Spark's Catalyst optimizer and DAG planner may "replan" and decide that shuffling is more efficient or necessary to meet your `coalesce` goal.

### Conclusion

- `coalesce()` is generally shuffle-free.
- But it can incur a shuffle:
  - If used after a wide transformation where partition locality is already broken.
  - If partition skew or imbalance is too high.
  - If explicitly requested with `shuffle=True`.

---

## What Does "Partition Locality Is Broken" Mean?

This concept is foundational in understanding how Spark optimizes (or struggles with) data movement in distributed systems.

### What is Partition Locality?

In Spark, partition locality refers to the natural alignment between how your data is stored and processed — meaning:

- Each partition of an RDD/DataFrame resides on a specific executor (a JVM process on a worker node).
- When Spark performs transformations, it tries to operate on data in-place on that executor to avoid expensive network transfers.
- If your data is "local" to an executor — meaning it hasn't been shuffled or moved unnecessarily — Spark can compute faster because it's using data that is already on the same machine.

### Example of Good Partition Locality

Imagine you have a DataFrame with 100 partitions, and you're reading a Parquet file where each file maps directly to a partition:

```python
df = spark.read.parquet("/data/2023/*.parquet")  # 100 files → 100 partitions
```

Each partition is "naturally" local — Spark can process each without shuffling data around.

But now consider what happens in this scenario:

```python
df = spark.read.parquet("...")
df2 = df.groupBy("country").count()
```

This `groupBy` triggers a shuffle. Why?

Because Spark must collect all rows with the same value of `country` together to perform the count.

That means rows from multiple original partitions now need to be moved across the cluster so that all data for a given `country` lands in the same partition.

This destroys the original partition locality — partitions no longer have a predictable or logical mapping to the original data source.

### What Does It Mean When Partition Locality Is Broken?

It means:

- The logical grouping of data that existed in the original partitions is gone.
- Data has been reshuffled across the cluster.
- Each resulting partition could now contain data that came from any number of original partitions and possibly from different nodes.
- Spark has lost any "natural" affinity between partitions and their underlying data.

This typically happens after wide transformations like:

- `groupBy()`
- `join()`
- `distinct()`
- `reduceByKey()`
- `sort()`

### Why Does This Matter for coalesce?

After locality is broken:

- The new shuffled partitions are not neatly aligned to executors anymore.
- When you call `coalesce(n)`, Spark tries to avoid moving data — but now it doesn't know how to collapse data effectively without creating skew.
- The `coalesce` planner may conclude that merging partitions without a shuffle would overload some partitions (a skew risk), so it decides to shuffle again.

In short:

- If partition locality is preserved, `coalesce` can just merge adjacent partitions efficiently.
- If locality is broken, `coalesce` may be forced to shuffle data again to avoid creating huge, uneven partitions.

### Summary

- **Partition locality** = the natural alignment of data within partitions, ideally with minimal data movement across nodes.
- When it's broken (after shuffles), data is no longer predictably distributed, and methods like `coalesce` can't collapse partitions efficiently without incurring a (partial or full) shuffle.