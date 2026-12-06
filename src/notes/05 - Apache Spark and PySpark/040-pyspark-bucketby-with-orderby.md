---
type: study-topic
area: Data Engineering
topic: "Pyspark: bucketBy with orderBy"
source_url: "https://chatgpt.com/share/68753ff4-3984-800b-84f8-775ae66e34a7"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: bucketBy with orderBy

**Source:** https://chatgpt.com/share/68753ff4-3984-800b-84f8-775ae66e34a7

---

## Why Use orderBy with bucketBy?

In PySpark, the `bucketBy` and `orderBy` (via `sortBy`) clauses often appear together, especially when setting up efficient data storage in tables. Let's break down the roles of each, why they're useful individually, and why they often work well together.

### What is bucketBy?

The `bucketBy` function is a way to divide data into a specified number of "buckets" based on a column or set of columns. Think of it as creating sections or partitions in a library where each section contains books that share something in common (like genre). In `bucketBy`, you specify:

- A number of buckets.
- A column (or columns) by which the data should be split.

Here's what happens with `bucketBy`:

- Data is grouped (bucketed) based on the hash of the column(s) values. Each bucket gets a roughly equal amount of data, ensuring that data with the same column value(s) end up in the same bucket.
- This makes `bucketBy` very useful for structured data and allows us to query specific buckets directly, rather than scanning the entire dataset, which speeds up certain types of operations.

### What is orderBy (sortBy)?

The `sortBy` function sorts data by one or more columns, either in ascending or descending order. Think of it as organizing each bookshelf in our library's section so that all books are arranged alphabetically by author or title.

With `sortBy`, you get:

- Data within each bucket (or partition) is sorted by specified columns. This ordering can greatly accelerate range-based queries or analytical operations that involve ordering (e.g., finding the top 10 or bottom 10 values).

### Why Use sortBy with bucketBy?

When you use `sortBy` in conjunction with `bucketBy`, you gain the benefits of both partitioning and ordering, which has a few advantages:

#### Optimized Query Performance

- By bucketing, you reduce the scan scope to only the relevant bucket(s) instead of the whole dataset.
- `sortBy` within each bucket allows for faster access to specific ranges within that bucket.

For example, if you're looking up users within a certain age range in a large dataset, bucketing by `user_id` and ordering by `age` allows Spark to quickly locate the relevant bucket and then efficiently filter by the sorted `age` column.

#### Improved Disk I/O

- `bucketBy` distributes data evenly across buckets, so each bucket fits within the storage constraints.
- `sortBy` keeps data organized, so when querying, Spark can retrieve ordered chunks of data, reducing unnecessary read operations.

#### Faster Joins

- When two datasets are bucketed and ordered by the same column, Spark can perform "bucketed joins," where only relevant buckets are joined rather than the entire datasets.
- This results in significant performance improvements, especially for large datasets.

### Practical Example

Suppose we have a dataset of sales transactions, and we want to frequently perform range queries on the `amount` column, as well as join this table with another dataset using `transaction_id`. Here's how we might set up `bucketBy` and `sortBy`:

```python
# Bucket by `transaction_id`, sort by `amount`
sales_df.write \
    .bucketBy(10, "transaction_id") \
    .sortBy("amount") \
    .saveAsTable("sales_bucketed_sorted")
```

- `bucketBy(10, "transaction_id")`: Splits data into 10 buckets by the `transaction_id` field, so similar transactions (based on `transaction_id`) will go to the same bucket.
- `sortBy("amount")`: Within each of those 10 buckets, data is ordered by the `amount` field. This setup makes range queries on `amount` efficient, as Spark can go directly to the relevant bucket and find the ordered data quickly.

### Summary

In essence, `bucketBy` and `sortBy` together allow PySpark to optimize data layout for faster access, reduced I/O, and more efficient joins. `bucketBy` divides data logically, while `sortBy` organizes it within those divisions. Combining these two can yield significant performance improvements in large-scale Spark applications, especially when handling range queries or joins.

---

## How Joins Work in Spark

A join operation in Spark involves bringing together rows from two datasets based on a common column(s), similar to how you might match records in two lists. Joins are essential for many types of analyses, but they can be computationally heavy, especially if the datasets are large. Spark has several strategies to perform joins, depending on how the data is distributed across the nodes in the cluster:

### Shuffle Hash Join

This join type is commonly used by default. It involves shuffling data across nodes so that rows with the same join keys are placed together.

A "shuffle" is like gathering all items from multiple rooms into a single location and then sorting them, which can take time if the data is large.

### Broadcast Join

In this join type, Spark sends (broadcasts) the entire contents of the smaller table to each node, allowing the join to happen locally on each node without shuffling.

It's efficient for situations where one table is small and the other is large.

### Sort-Merge Join

Spark uses this join when the data is already sorted on the join keys. It's more efficient than shuffle-based joins but only applies if both datasets are sorted on the join columns.

This join can speed up execution significantly since the pre-sorted data eliminates the need to shuffle and sort during the join.

---

## Bucketed Joins and How They Work

A bucketed join is a special type of join in Spark that becomes available when both datasets are bucketed and ordered by the same column(s). Here's why bucketed joins can be powerful:

- Since each dataset is divided into the same number of buckets by the join key, Spark can skip the shuffle step entirely.
- Instead of bringing data from multiple nodes together (which is what happens in a shuffle), Spark can join corresponding buckets directly on each node.

Imagine you have two datasets of sales and customer information, both bucketed by `customer_id`. With a bucketed join, Spark doesn't need to shuffle rows across nodes because it knows that `customer_id=123` will be in the same bucket in both datasets. This direct alignment allows Spark to join the data with minimal data movement, which saves significant time and resources.

---

## How bucketBy and sortBy Optimize Joins

Combining `bucketBy` with `sortBy` optimizes joins even further because of the way Spark can use sort-merge joins on bucketed data:

### Bucket Alignment

When two tables are bucketed by the same column, Spark can directly match the data between corresponding buckets, allowing bucketed joins.

### Ordering Within Buckets

When `sortBy` is used in addition to `bucketBy`, each bucket has data sorted within itself. This enables Spark to perform a sort-merge join directly within each bucket, leveraging the pre-sorted order.

For example, if `customer_id` in each bucket is ordered, Spark can merge the two tables like two sorted lists. This eliminates the need to re-sort each bucket during the join.

### Reduced Shuffling

Both bucketing and ordering reduce the need for data shuffling, which is one of the most time-consuming parts of Spark operations.

Bucketing minimizes the need for node-to-node data transfer, while ordering allows efficient in-bucket processing.

### Efficient Query Plans

Spark's query optimizer (Catalyst Optimizer) generates a plan for each query based on these storage characteristics. When it detects that tables are bucketed and ordered by the join keys, it picks the bucketed and/or sort-merge join plan automatically, which is far more efficient than a generic shuffle-based join.

This way, the Catalyst Optimizer can intelligently choose a join method that minimizes data movement, which can yield significant performance gains, especially for large tables.

---

## Practical Example with Query Plans

Let's revisit our example with sales and customer tables to see how this would look in practice.

Suppose we write these two tables as bucketed and ordered by `customer_id`:

```python
# Write both tables with the same bucketing and ordering
sales_df.write.bucketBy(10, "customer_id").sortBy("customer_id").saveAsTable("sales_bucketed")
customer_df.write.bucketBy(10, "customer_id").sortBy("customer_id").saveAsTable("customer_bucketed")
```

Then, when we query these tables with a join:

```python
# Join the bucketed tables on `customer_id`
result_df = spark.sql("""
    SELECT sales.*, customer.*
    FROM sales_bucketed sales
    JOIN customer_bucketed customer
    ON sales.customer_id = customer.customer_id
""")
```

In this case, Spark will recognize that both tables are bucketed and ordered by `customer_id`. The query plan created by Spark's Catalyst Optimizer will:

- Identify that a bucketed join is possible.
- Recognize the pre-ordering of `customer_id` within each bucket.
- Use a bucketed sort-merge join which eliminates the need for shuffle and additional sorting.

This query plan can dramatically reduce execution time for the join, which would otherwise involve significant data movement and sorting.

### Summary of Advantages

Using `bucketBy` and `sortBy` together allows Spark to:

- Optimize joins by using bucketed joins and sort-merge joins, reducing the need for shuffles.
- Reduce data movement, which is often a bottleneck in distributed systems.
- Speed up range queries and aggregations by working on ordered data within each bucket.

These optimizations are especially valuable in analytics-heavy applications, such as data warehousing, where frequent joins and range queries are common.

---

## Catalyst Optimizer: The Brain of Spark's Query Execution

The Catalyst Optimizer is the query optimization framework in Apache Spark, responsible for improving the performance of SQL and DataFrame operations by generating efficient execution plans. When you submit a query (e.g., SQL or DataFrame operation), Spark transforms the logical query plan into a physical query plan that can be executed efficiently on the cluster.

Think of the Catalyst Optimizer as the conductor of an orchestra. The conductor organizes the musicians (operations) in the best way to ensure the music (query execution) is performed as efficiently and accurately as possible.

### Steps of Catalyst Optimization

Here's how the Catalyst Optimizer works, step-by-step:

#### a. Logical Plan Generation

When you first submit a query, Spark translates it into an unoptimized logical plan. This is a high-level representation of your query.

For example, when you write a join or an aggregation, the logical plan contains the operations you want Spark to perform (e.g., "join two tables on customer_id").

```python
result_df = sales_df.join(customer_df, "customer_id")
```

Catalyst first sees this as a logical plan for the join operation.

#### b. Logical Plan Optimization

After the logical plan is generated, Catalyst applies various optimizations to improve performance. These optimizations include:

- **Predicate Pushdown**: Moving filters (conditions) as close to the data as possible to reduce unnecessary computations.
- **Constant Folding**: Simplifying constant expressions (like `2 + 3` to `5`).
- **Join Reordering**: Changing the order of joins to minimize data shuffling (which can be a major bottleneck).
- **Project Pruning**: Removing unnecessary columns from the query to reduce the amount of data processed.

These optimizations are equivalent to choosing the most efficient way to execute a task. Imagine a chef in a kitchen — instead of simply following a recipe step by step, the chef tries to find ways to save time by preparing multiple ingredients at once or using faster methods for cooking.

#### c. Physical Plan Generation

Once the logical plan is optimized, the Catalyst Optimizer then converts it into a physical plan. This is a low-level, optimized representation that determines how the operations will be carried out on the cluster.

The physical plan could involve different strategies, like using a shuffle join, broadcast join, or sort-merge join depending on the characteristics of the data.

The physical plan can be thought of as the final recipe for how the orchestra will perform the piece (your query). It specifies which instruments (operations) to use, how they should be played (execution strategy), and in what order.

#### d. Cost-Based Optimization

The Catalyst Optimizer also has a cost-based optimizer. This means Spark will compare the costs of different physical plans and choose the one with the least execution cost (i.e., the one that will run fastest or use the least resources).

This cost evaluation takes into account factors like data size, available indexes, and network costs (e.g., how much data must be shuffled between nodes).

The optimizer then outputs a final execution plan, which Spark will use to execute the query.

### How the Catalyst Optimizer Handles Joins

For joins, Catalyst makes a series of decisions to optimize the process:

- It will first analyze the types of joins (hash join, broadcast join, or sort-merge join).
- It can reorder joins to minimize the amount of data shuffled. For example, if one of the tables in a join is much smaller than the other, Catalyst may choose to broadcast the smaller table to all nodes instead of performing a full shuffle.
- If both tables are bucketed by the join key, Catalyst may choose a bucketed join instead of a full shuffle join, which avoids the need for data movement across nodes.

---

## How Spark Minimizes Shuffling During Joins

Shuffling refers to the process of redistributing data across different nodes in the cluster. It's required when Spark performs operations like joins, `groupBy`, or aggregations that need data from different partitions (nodes). However, shuffling is an expensive operation because it involves network I/O, which can be slow.

The goal of Spark is to minimize shuffling whenever possible to ensure the query runs efficiently.

### a. Broadcast Joins

If one table is much smaller than the other, Spark can use a broadcast join. In this case, Spark sends the entire smaller table to all the worker nodes, avoiding the need to shuffle the larger table. This is very efficient for small tables and eliminates the overhead of shuffling data.

*Analogy*: Imagine two people sharing their grocery lists. One person has a small list, and the other has a large one. Instead of swapping both lists, the person with the small list just gives their list to the other person, making the matching process faster.

### b. Bucketed Joins

Bucketed joins are possible when both tables are bucketed by the same column. If the tables are bucketed by `customer_id`, Spark will ensure that all records with the same `customer_id` end up in the same bucket. This eliminates the need to shuffle data because Spark can directly join the corresponding buckets across tables.

Spark will perform a sort-merge join within each bucket (since the data is already ordered), avoiding shuffling for the join operation itself.

*Analogy*: Imagine two grocery stores with customers' orders. Instead of mixing up all the orders, each store organizes the orders by customer (bucketed). When it's time to match orders, they can just look at the matching "customer" sections in each store and merge them without mixing up the whole store's inventory.

### c. Partitioning and Co-location

Spark can partition the data in ways that align with the join keys, reducing the need for shuffling. For instance, if the join key is `customer_id`, Spark can partition both datasets by `customer_id` so that corresponding rows are placed in the same partition.

Co-location ensures that data from different datasets that are likely to be joined are physically located on the same node, reducing the need for network communication.

### d. Sort-Merge Joins

If both tables are already sorted on the join keys, Spark can perform a sort-merge join. In this case, Spark doesn't need to shuffle the data because the data is already organized in a way that allows the merge to happen directly. Sort-merge joins are particularly effective when combined with bucketed and ordered data.

### Summary

- Catalyst Optimizer is Spark's internal query planner and optimizer. It improves query performance by applying rule-based and cost-based transformations to your query.
- Shuffling is a costly operation in Spark, and it's minimized by using strategies like broadcast joins, bucketed joins, and sort-merge joins.
- When both tables are bucketed by the join key, Spark can directly join the corresponding buckets without needing to shuffle data between nodes, drastically improving performance.

This combined approach of optimization and minimizing shuffling allows Spark to scale efficiently and handle large datasets in distributed environments.

---

## Is It Mandatory to Have the Same Number of Buckets on Both Sides?

### Short Answer

No, it's not strictly mandatory for the number of buckets to be the same on both sides of a join in Spark. However...

### Long Answer

It depends on the type of join and whether Spark can optimize it using a bucketed join execution path.

#### 1. When the Number of Buckets Is the Same (Ideal Case)

This is the ideal and most performant setup for a bucketed join:

- Both sides are bucketed on the same column(s)
- Both have the same number of buckets
- Both are sorted (if you want sort-merge join optimization)

In this case, Spark can do a 1:1 mapping between the buckets of the two tables — e.g., bucket 0 from Table A joins directly with bucket 0 from Table B.

✅ **Result**: No shuffle. Full bucketed sort-merge join. Maximum performance.

#### 2. When the Number of Buckets Is Different (Not Ideal)

Spark can still perform the join, but:

- It will fall back to a shuffle (full or partial), because bucket alignment isn't guaranteed
- If the number of buckets is not a common multiple, bucket matching isn't clean
- Spark cannot assume that corresponding bucket files contain matching join keys

This is especially problematic when:

- One table is bucketed with 10 buckets, and the other with 13 — no clean mapping
- Even if both are bucketed by the same column, Spark has to reshuffle one or both sides to match keys

❌ **Result**: Shuffle may be introduced → bucketed join optimization lost

#### 3. Is Bucketing Used at All When Bucket Counts Differ?

Here's what Spark does:

- It uses bucketing metadata stored in Hive metastore or catalog.
- If bucket specs (number of buckets, columns) match, Spark applies bucketed join optimization.
- If they don't match (either different columns or different `numBuckets`), Spark treats it as a regular join and usually performs a shuffle or broadcast join, depending on stats.

⚠️ Spark does **not** auto-harmonize mismatched buckets. No runtime remapping or interpolation is done to align bucket 1 of table A with bucket 2 of table B.

### TL;DR

| Condition | Bucketed Join Possible? | Notes |
| --- | --- | --- |
| Same columns + same bucket count | ✅ Yes | Best case — 1:1 mapping, no shuffle |
| Same columns + different count | ❌ No | Falls back to shuffle or broadcast |
| Different bucket columns | ❌ No | No optimization possible |

### Best Practice

If you want to leverage bucketed joins:

- Always ensure both sides of the join have the same number of buckets and the same bucketing columns.
- Store tables with the same bucketing specs.
- Define bucketing at write time via `saveAsTable` or `insertInto`, and keep bucket configs consistent across your ETL pipeline.

### How to Verify if Spark Used the Bucketed Join

Use `EXPLAIN FORMATTED` or `df.explain(True)` and look for:

- Join type: `SortMergeJoinExec`
- Absence of `ShuffleExchangeExec`
- Presence of `BucketedTableScanExec` (in some Spark versions)

---

## partitionBy vs bucketBy

| Feature | partitionBy | bucketBy |
| --- | --- | --- |
| Directory-based | Yes | No (file-based) |
| Data Skipping | Yes (directory pruning) | No (unless combined with sort) |
| Helps joins | No | Yes |
| Supported in Delta | Yes | Limited (needs workarounds) |

### Operational Caveats

- If bucketing columns have skew (e.g., too many records for a small set of keys), bucket sizes will be uneven — causing stragglers.
- Spark does **NOT** auto-detect bucketed layouts on file-based sources like Parquet/Delta unless registered as tables.
- Bucketing works best when enforced across the ETL pipeline and join patterns are stable.

### Best Practices

- Always use `saveAsTable` or `insertInto` to preserve bucketing metadata.
- Use consistent bucket counts across related tables.
- Choose bucket columns based on join frequency and cardinality.
- For range queries, combine `sortBy` with `bucketBy` on relevant columns.

### Debugging / Verifying

Use `EXPLAIN FORMATTED` or `.explain(True)` to check:

- Is it using `SortMergeJoinExec`?
- Is there a `Repartition` or `Sort` stage before the join?
- Use `spark.sql.shuffle.partitions` and `spark.sql.autoBroadcastJoinThreshold` to control fallback behaviors.