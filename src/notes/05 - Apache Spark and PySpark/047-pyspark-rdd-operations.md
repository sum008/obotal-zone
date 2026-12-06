---
type: study-topic
area: Data Engineering
topic: "PySpark: RDD Operations"
source_url: "https://chatgpt.com/share/6764079f-9c14-800b-91e2-818f49c7a8cc"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: RDD Operations

**Source:** https://chatgpt.com/share/6764079f-9c14-800b-91e2-818f49c7a8cc

---

PySpark RDDs (Resilient Distributed Datasets) are the low-level API of Apache Spark, offering fine-grained control for transformations and actions. Below, I provide practical code examples for core RDD usage like `map`, `reduce`, `flatMap`, and others, along with explanations and how these operations work internally. This explanation will also delve into the internals of Spark's distributed computing model.

## 1. Creating an RDD

An RDD can be created from a local collection or an external dataset (e.g., a file). Here's how:

```python
from pyspark import SparkContext

# Initialize SparkContext
sc = SparkContext("local", "RDDExample")

# Create RDD from a list
data = [1, 2, 3, 4, 5]
rdd = sc.parallelize(data)  # Distributes data across partitions

print("RDD Elements:", rdd.collect())  # Output: [1, 2, 3, 4, 5]
```

### Internal Mechanics

`parallelize` divides the data into chunks (partitions). Each partition is processed in parallel on worker nodes. By default, the number of partitions is derived from the cluster configuration.

## 2. Map: Transforming Data

The `map` operation applies a function to each element of the RDD.

```python
# Multiply each element by 2
mapped_rdd = rdd.map(lambda x: x * 2)
print("Mapped RDD:", mapped_rdd.collect())  # Output: [2, 4, 6, 8, 10]
```

### How It Works

- Each partition independently applies the function to its elements.
- The transformation is lazy, meaning it's not executed until an action (e.g., `collect`) triggers computation.

### Internally

- A task is sent to each worker node to apply the transformation on its partition.
- Results are aggregated back to the driver when an action is called.

## 3. FlatMap: Flattening Results

The `flatMap` operation is like `map`, but it flattens the output.

```python
# Split strings into words
string_rdd = sc.parallelize(["hello world", "apache spark"])
flat_mapped_rdd = string_rdd.flatMap(lambda x: x.split(" "))
print("FlatMapped RDD:", flat_mapped_rdd.collect())  # Output: ['hello', 'world', 'apache', 'spark']
```

### How It Works

`flatMap` produces zero or more outputs for each input, flattening nested structures.

## 4. Reduce: Aggregating Data

The `reduce` action aggregates data by applying a function repeatedly.

```python
# Sum all elements
sum_result = rdd.reduce(lambda a, b: a + b)
print("Sum of Elements:", sum_result)  # Output: 15
```

### How It Works

- A reduce task is applied within each partition.
- The results from each partition are then combined at the driver.

### Internals

Spark optimizes this with tree aggregation for scalability, avoiding single-point bottlenecks.

## 5. Filter: Removing Unwanted Data

```python
# Filter even numbers
filtered_rdd = rdd.filter(lambda x: x % 2 == 0)
print("Filtered RDD:", filtered_rdd.collect())  # Output: [2, 4]
```

### How It Works

Partitions are processed independently. Only elements satisfying the condition are kept.

## 6. CombineByKey: Custom Aggregation

`combineByKey` is used for RDDs of key-value pairs to perform custom aggregation.

```python
# Create a key-value RDD
kv_rdd = sc.parallelize([("a", 1), ("b", 2), ("a", 3), ("b", 4)])

# Custom aggregation: sum values for each key
combined_rdd = kv_rdd.combineByKey(
    lambda v: v,               # Initial value
    lambda acc, v: acc + v,    # Combine values within a partition
    lambda acc1, acc2: acc1 + acc2  # Combine values across partitions
)

print("CombinedByKey RDD:", combined_rdd.collect())  # Output: [('a', 4), ('b', 6)]
```

### Internals

- **CreateCombiner**: Initializes an accumulator for the key.
- **MergeValue**: Combines a new value with the accumulator.
- **MergeCombiners**: Merges accumulators across partitions.

## 7. Reading and Writing Data

### Reading Data

```python
# Read a text file
file_rdd = sc.textFile("example.txt")  # Replace with a valid path
print("File RDD:", file_rdd.collect())
```

**Internals:** Splits the file into chunks (based on block size) and assigns them to partitions.

### Writing Data

```python
# Save the RDD as a text file
file_rdd.saveAsTextFile("output_path")  # Output directory
```

**Internals:** Each partition writes its data independently to the output path.

## Spark Execution Model Recap

| Component | Role |
|-----------|------|
| **Driver Program** | Coordinates transformations and actions. |
| **Transformations** | Lazily evaluated and optimized into a Directed Acyclic Graph (DAG). |
| **Actions** | Trigger execution, breaking the DAG into stages. |
| **Executors** | Perform tasks on partitions in parallel. |

### Interview Preparation Tips

- **Key Concepts:** Understand the difference between narrow (e.g., `map`) and wide (e.g., `reduceByKey`) dependencies.
- **Optimization:** Familiarize yourself with partitioning, caching, and broadcast variables.
- **Debugging:** Use `rdd.toDebugString()` to visualize lineage.
- **Performance:** Know when to use RDDs vs. higher-level APIs like DataFrame/Dataset.

---

## Deep Dive: combineByKey, reduceByKey, groupByKey

These are essential operations for handling key-value RDDs (i.e., `RDD[(K, V)]`) and are crucial for aggregation tasks.

### Differences Between These Functions

| Feature | combineByKey | reduceByKey | groupByKey |
|---------|-------------|-------------|------------|
| Flexibility | Most flexible | Moderate | Least flexible |
| Custom Aggregation | Yes | No | No |
| Intermediate Data Structure | Yes | No | No |
| Shuffle Efficiency | High (optimized) | High (optimized) | Low (shuffles all data) |
| Example Use Case | Computing averages | Sums, max, etc. | Retaining all values |

---

### 1. combineByKey

`combineByKey` is the most flexible aggregation function. It allows you to specify three custom functions:
- **CreateCombiner**: Defines how to create the initial value for a key.
- **MergeValue**: Defines how to merge new values with the current value in a single partition.
- **MergeCombiners**: Defines how to merge results from different partitions.

#### Example: Compute the Average per Key

Suppose you have an RDD of `(key, value)` pairs where values are integers, and you want to compute the average value per key.

```python
kv_rdd = sc.parallelize([("a", 1), ("b", 2), ("a", 3), ("b", 4), ("a", 5)])

# Compute the average
average_rdd = kv_rdd.combineByKey(
    lambda value: (value, 1),               # CreateCombiner: Initialize (sum, count)
    lambda acc, value: (acc[0] + value, acc[1] + 1),  # MergeValue: Update sum & count
    lambda acc1, acc2: (acc1[0] + acc2[0], acc1[1] + acc2[1])  # MergeCombiners
)

# Convert (sum, count) into average
average_rdd = average_rdd.mapValues(lambda acc: acc[0] / acc[1])

print("Average RDD:", average_rdd.collect())
# Output: [('a', 3.0), ('b', 3.0)]
```

**When to Use:**
- When you need custom behavior for how values are aggregated.
- For cases requiring intermediate data structures, like computing averages.

---

### 2. reduceByKey

`reduceByKey` is a simpler aggregation function compared to `combineByKey`. It combines values for the same key using an associative reduce function.

#### Example: Sum of Values for Each Key

```python
kv_rdd = sc.parallelize([("a", 1), ("b", 2), ("a", 3), ("b", 4), ("a", 5)])

# Compute the sum
sum_rdd = kv_rdd.reduceByKey(lambda x, y: x + y)

print("Sum RDD:", sum_rdd.collect())
# Output: [('a', 9), ('b', 6)]
```

#### Example: Find the Maximum Value for Each Key

```python
# Find the maximum value for each key
max_rdd = kv_rdd.reduceByKey(lambda x, y: max(x, y))

print("Max RDD:", max_rdd.collect())
# Output: [('a', 5), ('b', 4)]
```

**When to Use:**
- For simple aggregations like sum, max, or product.
- When no intermediate data structure is required.

**Internal Mechanics:**
- Aggregation occurs locally within each partition first, reducing the amount of data shuffled across the network.
- Results from partitions are combined to compute the final output.

---

### 3. groupByKey

`groupByKey` groups all values associated with the same key. It produces an RDD of `(key, iterable)` pairs.

#### Example: Group Values for Each Key

```python
kv_rdd = sc.parallelize([("a", 1), ("b", 2), ("a", 3), ("b", 4), ("a", 5)])

# Group values by key
grouped_rdd = kv_rdd.groupByKey()

# Convert grouped values into lists for readability
grouped_rdd = grouped_rdd.mapValues(list)

print("Grouped RDD:", grouped_rdd.collect())
# Output: [('a', [1, 3, 5]), ('b', [2, 4])]
```

**When to Use:**
- When you need to retain all values for each key for further processing.

**Drawback:**
- `groupByKey` shuffles all values across the network, which can be inefficient.
- Avoid for large datasets, as it can cause memory and network bottlenecks.

---

## Deep Dive: Internal Execution

### Partitioning

Key-value RDDs are partitioned based on a hash of the key. This ensures that keys with the same value go to the same partition.

### Aggregation Steps

| Operation | Description |
|-----------|-------------|
| `reduceByKey` | Combines values locally within each partition first, reducing the amount of data shuffled. |
| `combineByKey` | Uses three stages: create initial values, merge within partitions, and merge across partitions. |
| `groupByKey` | Directly shuffles all values across partitions, causing potential inefficiencies. |

### Network Optimization

Wide transformations (e.g., `combineByKey`, `reduceByKey`) use shuffle writes and reads but optimize by aggregating data locally before shuffling.

---

## Advanced Example: Combining All Three

**Problem:** Compute the Average for Each Key but Filter Keys with a Sum Below a Threshold

```python
kv_rdd = sc.parallelize([("a", 1), ("b", 2), ("a", 3), ("b", 4), ("a", 5)])

# Compute sum and count using combineByKey
sum_count_rdd = kv_rdd.combineByKey(
    lambda value: (value, 1),  # Initial (sum, count)
    lambda acc, value: (acc[0] + value, acc[1] + 1),  # MergeValue
    lambda acc1, acc2: (acc1[0] + acc2[0], acc1[1] + acc2[1])  # MergeCombiners
)

# Filter keys with sum < 5
filtered_rdd = sum_count_rdd.filter(lambda x: x[1][0] >= 5)

# Compute average
average_rdd = filtered_rdd.mapValues(lambda acc: acc[0] / acc[1])

print("Filtered Average RDD:", average_rdd.collect())
# Output: [('a', 3.0), ('b', 3.0)]
```

---

## Understanding combineByKey Parameter Flow

A common question: in the `combineByKey` example below, if the first lambda creates `(value, 1)`, why does the second lambda only see `value` and not `(value, 1)`?

```python
average_rdd = kv_rdd.combineByKey(
    lambda value: (value, 1),               # CreateCombiner: Initialize (sum, count)
    lambda acc, value: (acc[0] + value, acc[1] + 1),  # MergeValue: Update sum & count
    lambda acc1, acc2: (acc1[0] + acc2[0], acc1[1] + acc2[1])  # MergeCombiners
)
```

### What Happens Internally in combineByKey?

The function `combineByKey` processes the data in three stages for each key:

#### CreateCombiner (`lambda value: (value, 1)`)
- Applied the first time a key is encountered in a partition.
- Takes the value associated with the key and initializes a combiner (a structure to hold the aggregated result for the key).

Example:
```
Input data: [("a", 1), ("b", 2), ("a", 3)]
CreateCombiner for "a": (1, 1)  -> (sum = 1, count = 1)
```

#### MergeValue (`lambda acc, value: (acc[0] + value, acc[1] + 1)`)
- Applied for subsequent occurrences of the same key within the same partition.
- Merges the new value into the existing combiner (`acc`).

Example:
```
Existing combiner for "a": (1, 1)
New value for "a": 3
MergeValue: (1 + 3, 1 + 1) = (4, 2)
```

#### MergeCombiners (`lambda acc1, acc2`)
- After the data has been partitioned and shuffled, applied to merge combiners from different partitions.

Example:
```
Combiner for "a" from partition 1: (4, 2)
Combiner for "a" from partition 2: (5, 3)
MergeCombiners: (4 + 5, 2 + 3) = (9, 5)
```

### Why Doesn't MergeValue Receive (value, 1)?

The `CreateCombiner` step transforms the original value into a `(value, 1)` tuple, so subsequent steps always work on this tuple. By the time `MergeValue` is applied, the combiner (e.g., `(value, count)` tuple) has already been created, and new values are passed in as `value`.

### Step-by-Step Example

**Input RDD:** `[("a", 1), ("b", 2), ("a", 3)]`

**Execution Breakdown:**

1. **Partition the RDD:** Spark splits the data into partitions (e.g., one partition for simplicity).

2. **First Key Encountered (CreateCombiner):**
   - For key "a" with value 1: `CreateCombiner` is called with `1`.
   - Result: `"a"` -> `(1, 1)` (sum = 1, count = 1).

3. **Second Occurrence of the Same Key (MergeValue):**
   - For key "a" with value 3: `MergeValue` is called with the current combiner `(1, 1)` and the new value `3`.
   - Result: `(1 + 3, 1 + 1) = (4, 2)`.

4. **Repeat for Other Keys:** Similar steps occur for "b".

**Key Idea:** Transformation Happens Once
- The `CreateCombiner` step transforms values from their original form into the initialized combiner structure `((value, count))`.
- From this point on: the combiner is updated using `MergeValue`; the value passed to `MergeValue` is the original value associated with the key (not the combiner).

### How to Verify This Behavior in Spark

You can inspect what's happening by adding logging or print statements inside the lambdas:

```python
def create_combiner(value):
    print(f"CreateCombiner called with value: {value}")
    return (value, 1)

def merge_value(acc, value):
    print(f"MergeValue called with acc: {acc}, value: {value}")
    return (acc[0] + value, acc[1] + 1)

def merge_combiners(acc1, acc2):
    print(f"MergeCombiners called with acc1: {acc1}, acc2: {acc2}")
    return (acc1[0] + acc2[0], acc1[1] + acc2[1])

average_rdd = kv_rdd.combineByKey(
    create_combiner,
    merge_value,
    merge_combiners
)

# Force computation
average_rdd.collect()
```

**Expected Output:**
```
CreateCombiner called with value: 1
CreateCombiner called with value: 2
MergeValue called with acc: (1, 1), value: 3
MergeCombiners called with acc1: (4, 2), acc2: (5, 3)
```

### Summary

- **CreateCombiner** initializes the structure for the first occurrence of a key (e.g., `(value, 1)`).
- **MergeValue** updates this structure with new values.
- The reason `MergeValue` only receives the original value (not `(value, 1)`) is that the transformation `(value, 1)` only happens during the `CreateCombiner` stage. From then on, Spark applies the logic defined in `MergeValue` to update the already-transformed combiner.

---

### Interview Tips

- **Key Differences:** Be ready to explain when to use each function and their trade-offs (e.g., `reduceByKey` vs. `groupByKey`).
- **Performance Considerations:** Discuss shuffle efficiency and why `reduceByKey` is preferred over `groupByKey` for aggregations.
- **Examples:** Use real-world scenarios like computing word counts, sales data analysis, or log aggregation.