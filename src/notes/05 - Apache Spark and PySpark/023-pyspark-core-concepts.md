---
type: study-topic
area: Data Engineering
topic: "Pyspark: Core concepts"
source_url: "https://chatgpt.com/share/6729eb9f-6290-8001-b28c-c177a5b6959f"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: Core concepts

**Source:** https://chatgpt.com/share/6729eb9f-6290-8001-b28c-c177a5b6959f

**Page title:** Spark Core Concepts Explained

---

These are core concepts in Apache Spark, a popular distributed computing framework. Let's break each term down in the context of Spark, along with examples.

### 1. Resilient Distributed Dataset (RDD)

RDD is the fundamental data structure in Spark, representing an immutable distributed collection of objects. RDDs are resilient because they can recover from failures using lineage information. You can perform operations on RDDs in two main ways: Transformations (e.g., map, filter, flatMap) and Actions (e.g., collect, reduce).

```python
from pyspark import SparkContext

# Initialize Spark Context
sc = SparkContext("local", "RDD Example")

# Create an RDD from a list of numbers
data = [1, 2, 3, 4, 5]
rdd = sc.parallelize(data)

# Perform a transformation (map each element to its square)
squared_rdd = rdd.map(lambda x: x ** 2)

# Perform an action to collect the results
print(squared_rdd.collect())  # Output: [1, 4, 9, 16, 25]
```

### 2. Directed Acyclic Graph (DAG)

In Spark, a DAG represents a series of transformations on RDDs that lead to the final output. When you perform actions on RDDs, Spark builds a DAG of stages and tasks that it executes. This DAG structure helps Spark understand the dependencies between RDDs and optimize execution by breaking it down into stages.

For example:
- `rdd.map()` creates a transformation in the DAG.
- The action `collect()` at the end triggers execution of the DAG.

### 3. Job

A Job is created in Spark every time an action (e.g., collect, count, saveAsTextFile) is called. Spark submits each job to the cluster, which contains the full DAG of transformations and actions that must be executed to complete the action.

```python
# Example action triggering a job
result = rdd.reduce(lambda x, y: x + y)  # reduce is an action, so it starts a job
print(result)
```

### 4. Stage

A Stage in Spark is a physical unit of execution. The DAG is divided into stages based on shuffles (operations that require data to be moved across the cluster). Each stage consists of tasks that are executed in parallel on different partitions of the data.

For example, in a map-reduce operation:
- The map part is one stage.
- The reduce part is another stage, separated by a shuffle.

### 5. Lineage

Lineage is the sequence of transformations applied to an RDD. Spark uses this lineage information to recompute lost data if there's a failure. Each RDD contains information about its parent RDD, so Spark can trace back through the DAG to recompute any missing data.

```python
# Creating a lineage of transformations
rdd1 = sc.parallelize([1, 2, 3, 4])
rdd2 = rdd1.map(lambda x: x * 2)
rdd3 = rdd2.filter(lambda x: x > 5)

# The lineage for rdd3 includes rdd1 and rdd2
print(rdd3.toDebugString())  # Displays the lineage information
```

**Output of `toDebugString()`:**

```text
(2) PythonRDD[2] at RDD at PythonRDD.scala:53 []
 |  MapPartitionsRDD[1] at filter at <stdin>:4 []
 |  MapPartitionsRDD[0] at map at <stdin>:3 []
 |  ParallelCollectionRDD[0] at parallelize at <stdin>:2 []
```

**Explanation:**
- **PythonRDD[2]:** Represents rdd3, which is the final RDD after the filter transformation.
- **MapPartitionsRDD[1]:** Represents rdd2, which was created using the map transformation on rdd1.
- **MapPartitionsRDD[0]:** Represents rdd1, which is the initial RDD created by calling parallelize.
- **ParallelCollectionRDD[0]:** The source RDD created from the original data [1, 2, 3, 4].

The numbers in parentheses (e.g., (2)) represent the number of partitions in each RDD.

### 6. Accumulators

Accumulators are variables that are only "added" to (e.g., counters or sums) and used to aggregate information across the cluster. They are write-only from workers' perspective, meaning workers can only add to accumulators but not read their values.

```python
# Initialize an accumulator
accum = sc.accumulator(0)

# Define a function to increment the accumulator for even numbers
def count_even(num):
    if num % 2 == 0:
        accum.add(1)
    return num

# Apply the function to each element in the RDD
rdd = sc.parallelize([1, 2, 3, 4, 5, 6])
rdd.map(count_even).collect()

# The accumulator should now hold the count of even numbers
print(accum.value)  # Output: 3
```

### 7. Broadcast Variables

Broadcast Variables are used to efficiently distribute large, read-only data across all worker nodes. Spark sends a copy of the broadcast variable to each executor, reducing the need to ship data repeatedly with each task.

```python
# Initialize a broadcast variable
broadcast_var = sc.broadcast([1, 2, 3])

# Use the broadcast variable inside an RDD operation
rdd = sc.parallelize([1, 2, 3, 4, 5])
result = rdd.map(lambda x: x * broadcast_var.value[0]).collect()

print(result)  # Output: [1, 2, 3, 4, 5] * 1
```

---

These components — RDDs, DAGs, jobs, stages, lineage, accumulators, and broadcast variables — enable Spark's distributed and fault-tolerant computations.

---

### Lineage in DataFrames

In PySpark DataFrames, you can examine the execution plan, including optimizations and transformations, using the `.explain()` method. While this isn't exactly the same as RDD lineage, it shows the logical and physical plans for the DataFrame operations, including how Spark will execute them.

```python
from pyspark.sql import SparkSession

# Initialize Spark Session
spark = SparkSession.builder.master("local").appName("DataFrame Lineage Example").getOrCreate()

# Create a DataFrame from a list of values
data = [(1,), (2,), (3,), (4,)]
df1 = spark.createDataFrame(data, ["value"])

# Apply transformations
df2 = df1.withColumn("double", df1["value"] * 2)
df3 = df2.filter(df2["double"] > 5)

# Display the execution plan (lineage) for df3
df3.explain()
```

**Expected Output of `df3.explain()`:**

```text
== Physical Plan ==
*(1) Filter (isnotnull(double#3) && (double#3 > 5))
+- *(1) Project [value#0, (value#0 * 2) AS double#3]
   +- Scan ExistingRDD[value#0]
```

**Explanation:**
- **Filter:** The final transformation filters rows where the double column is greater than 5.
- **Project:** This represents the withColumn transformation that created the double column by doubling value.
- **Scan ExistingRDD:** The source of the DataFrame, which in this case is the original df1 DataFrame created from the list.

Using `.explain()`, you can see how the DataFrame is transformed through the stages of the physical plan. This is Spark's way of optimizing and executing DataFrame operations, similar to how it builds a lineage with RDDs.

---

### Accumulators and Broadcast Variables in DataFrames

In PySpark DataFrames, you can use Accumulators to perform global counters or aggregations across all nodes and Broadcast Variables to share large, read-only data efficiently across the cluster.

#### 1. Accumulators Example in PySpark DataFrames

Accumulators allow you to update a variable across worker nodes, often useful for counting occurrences.

```python
from pyspark.sql import SparkSession

# Initialize Spark Session
spark = SparkSession.builder.master("local").appName("Accumulator Example").getOrCreate()

# Initialize an accumulator
count_acc = spark.sparkContext.accumulator(0)

# Create a DataFrame
data = [(1,), (2,), (3,), (4,), (5,)]
df = spark.createDataFrame(data, ["value"])

# Define a function that increments the accumulator if value is even
def count_even(row):
    global count_acc
    if row.value % 2 == 0:
        count_acc += 1

# Use `foreach` to apply the function to each row in the DataFrame
df.foreach(count_even)

# Access the accumulator value (number of even numbers)
print("Number of even numbers:", count_acc.value)  # Output: 2
```

In this example, we increment the accumulator `count_acc` for each even number in the DataFrame, and after processing, it holds the count of even numbers.

#### 2. Broadcast Variables Example in PySpark DataFrames

Broadcast variables allow you to share large, read-only data across all nodes without re-sending it with every task.

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import col

# Initialize Spark Session
spark = SparkSession.builder.master("local").appName("Broadcast Example").getOrCreate()

# Create a DataFrame
data = [(1, "apple"), (2, "banana"), (3, "cherry"), (4, "date")]
df = spark.createDataFrame(data, ["id", "fruit"])

# Broadcast a dictionary with additional information about each fruit
fruit_colors = {1: "red", 2: "yellow", 3: "red", 4: "brown"}
broadcast_var = spark.sparkContext.broadcast(fruit_colors)

# Define a function to add the color based on the broadcasted dictionary
def add_color(row):
    return broadcast_var.value.get(row.id, "unknown")

# Register the function as a UDF (User Defined Function)
from pyspark.sql.functions import udf
from pyspark.sql.types import StringType

add_color_udf = udf(add_color, StringType())

# Use the UDF to add a new column to the DataFrame
df_with_color = df.withColumn("color", add_color_udf(col("id")))

# Show the result
df_with_color.show()
```

**Output:**

```text
+---+-------+------+
| id|  fruit| color|
+---+-------+------+
|  1|  apple|   red|
|  2| banana|yellow|
|  3| cherry|   red|
|  4|   date| brown|
+---+-------+------+
```

In this example, we broadcast a dictionary `fruit_colors` and use it to add a color column to the DataFrame, using a UDF that accesses the broadcast variable.

---

### DAG Creation Order and Optimization

**Is Spark DAG created after optimized physical plan? And stage after DAG?**

In Spark, the DAG (Directed Acyclic Graph) is created **before** the optimized physical plan, not after. Here's a breakdown of how Spark builds its execution plan and the role of the DAG, optimized plan, and stages:

1. **Logical Plan:** Spark first creates a logical plan by parsing and analyzing the code (transformations and actions on RDDs or DataFrames). This logical plan represents what operations need to be performed without any specific details on execution.

2. **Optimized Logical Plan:** Spark applies Catalyst Optimizer on the initial logical plan to create an optimized logical plan. This optimization includes predicate pushdowns, column pruning, and other logical optimizations to reduce the data processed and improve performance.

3. **DAG Creation:** After the logical optimizations, Spark creates a DAG (Directed Acyclic Graph) of stages based on transformations, outlining the dependencies and sequence of operations needed to execute the job. This DAG is split into stages based on transformations that require shuffling (like groupBy, join, etc.).

4. **Physical Plan (including Stage Creation):** Spark then generates an optimized physical plan, mapping out how the DAG's tasks will run on the cluster. During this step, Spark determines the stages based on shuffle boundaries and breaks the tasks down into parallel operations, creating a more efficient execution structure.

5. **Stage Execution:** Finally, each stage in the physical plan is executed as a series of tasks on the cluster.

**In summary:**
- DAG creation happens **after logical optimization** and **before physical planning**.
- Stages are created **during the physical planning phase** as Spark breaks the DAG down at shuffle boundaries.

**Key Takeaway:** The DAG is created from the optimized logical plan but before the physical execution plan. Stages are then defined within the physical plan, dividing the DAG based on shuffle boundaries.

---

### Why Does Optimized Physical Plan Come After DAG?

The optimized physical plan in Spark is created after the DAG (Directed Acyclic Graph) is generated because Spark's logical optimizations focus on data processing efficiency and reduction, whereas physical optimizations focus on actual execution on the cluster.

**Why DAG Comes Before the Optimized Physical Plan**

1. **Logical vs. Physical Optimization Goals:**
   - **Logical Optimizations** (which occur before the DAG) aim to minimize data processing by simplifying expressions, applying filters early, eliminating unnecessary columns, etc. These optimizations do not consider execution details like task parallelism, partitioning, or shuffling.
   - **Physical Optimizations** (after the DAG) involve breaking the DAG into stages, determining execution strategies, and applying optimizations specific to execution on the cluster (e.g., file formats, partition sizes, shuffle optimizations).

2. **Stage Creation Based on Shuffle Boundaries:**
   The DAG is broken into stages at boundaries where data needs to be shuffled across nodes. Each stage represents a group of tasks that can be performed without any data exchange between nodes. By defining the DAG first, Spark identifies exactly where these shuffle boundaries are needed, and only then does it proceed to optimize the physical plan for efficient data movement across stages.

3. **Optimized Physical Plan for Task-Level Parallelism:**
   After the DAG and stages are defined, Spark generates the optimized physical plan by selecting execution strategies (e.g., choosing between different join algorithms) and determining the most efficient way to perform each stage on the cluster. This physical optimization leverages information about available resources, data locality, and the cluster's configuration, allowing Spark to decide how tasks within each stage can be distributed and executed in parallel.

**How This Order Impacts Performance**

- **Efficient Data Movement:** By identifying shuffle boundaries during DAG creation, Spark optimizes the number and size of shuffles in the physical plan, reducing network I/O. Efficient shuffling is crucial because shuffles are one of the most expensive operations in Spark, both in terms of time and resource usage.

- **Reduced Data Processing with Logical Optimizations:** Logical optimizations like predicate pushdowns (filtering rows early) and projection pushdowns (selecting only necessary columns) in the DAG reduce the amount of data Spark needs to process. With a smaller, optimized logical plan, the physical plan becomes lighter, as Spark can focus only on the data that truly needs to be processed.

- **Optimized Task Distribution:** With the DAG divided into optimized stages, Spark can intelligently allocate tasks to nodes based on data locality and resource availability. The physical plan optimizes task distribution, reducing data transfer costs and ensuring each stage executes in the most parallel and efficient way possible.

**Summary:** The ordering of DAG creation before physical optimization enables Spark to:
1. Reduce the data footprint early through logical optimization.
2. Identify optimal shuffle boundaries to minimize costly data transfers.
3. Efficiently distribute and parallelize tasks during execution, maximizing cluster resources.

This sequence enhances Spark's performance by balancing high-level data reduction with low-level execution efficiency, making it well-suited for large-scale data processing.