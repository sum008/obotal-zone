---
type: study-topic
area: Data Engineering
topic: "PySpark: Partition Pruning, Predicate Pushdown, Catalyst Optimization, Tungsten Memory Management"
source_url: "https://chatgpt.com/share/672994bb-4b60-8001-aac9-ce3c74f383ea"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Partition Pruning with Predicate Pushdown, Catalyst Optimization & Tungsten Memory Management

**Source:** https://chatgpt.com/share/672994bb-4b60-8001-aac9-ce3c74f383ea

---

## Partition Pruning in PySpark

### What is Partition Pruning?

Partition pruning is a performance optimization technique used to minimize the amount of data read from disk by focusing only on relevant partitions. This is particularly useful when working with large datasets divided into partitions, such as those in HDFS or S3.

Imagine a library with many shelves, each dedicated to a specific genre. If you're looking for science fiction books, you'd go straight to the "Science Fiction" shelf and ignore the others. This is essentially what partition pruning does. Instead of scanning the entire dataset, PySpark only reads data from partitions that are relevant to the query, based on a filtering condition (or "predicate").

For instance, if your dataset is partitioned by a column like "year," and you want data only from 2023, partition pruning ensures that only the data in the 2023 partition is scanned, saving time and resources.

### How Partition Pruning Works in PySpark

In PySpark, partition pruning can automatically occur when you query a partitioned dataset with a filter on the partition column(s). PySpark will "prune" or skip partitions that don't match the filter condition, reducing the I/O load by reading only the necessary files.

#### Step 1: Create a Partitioned Dataset

Suppose we have a dataset partitioned by "year" and "month." In a Parquet format, this might look something like this:

```text
/data
└── year=2021
    └── month=01
    └── month=02
└── year=2022
    └── month=01
    └── month=02
```

#### Step 2: Read the Data and Apply a Filter

When you load a dataset and apply a filter on the partition columns, PySpark uses partition pruning to select only the relevant partitions.

```python
from pyspark.sql import SparkSession

# Initialize SparkSession
spark = SparkSession.builder \
    .appName("Partition Pruning Example") \
    .getOrCreate()

# Load partitioned data (e.g., in Parquet format)
df = spark.read \
    .format("parquet") \
    .load("/data")

# Apply filter on partition columns
filtered_df = df.filter("year = 2022 AND month = 01")
```

In this example, because we filtered on year and month, PySpark understands it only needs to read from the `/data/year=2022/month=01/` folder, ignoring other folders like `/data/year=2021/`. This filtering of partitions without reading them is what we call partition pruning.

---

## Understanding Predicate Pushdown

Predicate pushdown is another optimization technique that works similarly but operates at a finer granularity. It pushes down filtering operations as close to the data source as possible, meaning the filtering is applied early in the data read process, often within the storage layer or file format (like Parquet or ORC), which can apply row-level filtering directly within files.

### How Partition Pruning and Predicate Pushdown Work Together

Partition pruning is about skipping partitions at the directory level, while predicate pushdown applies conditions within files. Together, they allow PySpark to avoid unnecessary reads at both the partition and row levels.

For instance, in a query with multiple conditions, PySpark will first apply partition pruning to skip irrelevant partitions and then use predicate pushdown to filter rows within those partitions.

#### Full Example: Using Partition Pruning and Predicate Pushdown in PySpark

Let's say we have a dataset of sales records partitioned by year and month, and we only want to find sales with a specific condition, such as high-value orders in January 2022.

- Partition Pruning will skip irrelevant partitions (all partitions not in `/year=2022/month=01/`).
- Predicate Pushdown will filter rows within the selected partition files based on the high-value order condition.

```python
from pyspark.sql import SparkSession

# Start Spark session
spark = SparkSession.builder \
    .appName("Partition Pruning and Predicate Pushdown") \
    .getOrCreate()

# Load partitioned data
df = spark.read \
    .format("parquet") \
    .load("/data/sales_records")

# Apply a filter on both partition and non-partition columns
filtered_df = df.filter("year = 2022 AND month = 01 AND order_value > 1000")

# Perform an action to trigger the read and pruning
filtered_df.show()
```

**Explanation of What's Happening:**

- **Partition Pruning**: PySpark sees that you filtered on year and month, so it only loads data from the folder `/data/sales_records/year=2022/month=01/`.
- **Predicate Pushdown**: Within the files in this partition, the additional condition `order_value > 1000` is pushed down to the Parquet reader. This allows Parquet to skip rows that don't meet the condition, avoiding reading irrelevant data.

### Verifying Partition Pruning and Predicate Pushdown

To confirm these optimizations, you can use the `explain()` function to see the query plan and ensure that partition pruning and predicate pushdown are applied.

```python
filtered_df.explain()
```

This will display the logical and physical query plans. Look for indicators like `PushedFilters` in the output, which show the predicates pushed down to the file level, and whether only the relevant partitions are being read.

### Key Takeaways

- Partition Pruning minimizes the data read by only scanning relevant partitions based on directory structure.
- Predicate Pushdown goes a level deeper, filtering data within files to avoid reading unnecessary rows.
- Both optimizations together significantly reduce I/O and improve performance, especially for large datasets.

---

## How Parquet and ORC Apply These Filters

### How Parquet and ORC Are Structured for Efficient Filtering

Both Parquet and ORC are columnar storage formats. Columnar storage means that data for each column is stored sequentially rather than row-by-row. This makes certain operations, especially filtering, much faster. Here's why:

- **Columnar Storage**: When data is organized by column, you can read only the specific columns you need, skipping over others. This is especially useful for large datasets with many columns when you're only interested in a subset.
- **File Splitting**: Files are split into chunks, each containing metadata about the data inside. This allows for efficient navigation, as you can skip sections of the file that don't meet query criteria.
- **Statistics**: Parquet and ORC files store summary statistics at multiple levels (e.g., file-level, row group-level, page-level). These statistics include values like min, max, and count for each column, making it easier to determine if a given section contains relevant data.

### Mechanics of Predicate Pushdown in Parquet and ORC

#### 1. Metadata and Row Group Structure

In both Parquet and ORC, data is divided into row groups or stripes:

- Parquet divides data into "row groups."
- ORC divides data into "stripes."

Each row group (or stripe) has its own metadata and statistics for each column within that chunk, allowing the engine to quickly assess whether to read or skip a chunk based on the filtering conditions.

**Example:**

Let's say we have a dataset of sales data with a `sales_amount` column. When you query for `sales_amount > 1000`, Parquet and ORC can look at the min and max values of `sales_amount` in each row group:

- If a row group's max value is less than or equal to 1000, it can be skipped entirely.
- If the min value is greater than 1000, then the entire row group can be included without further filtering within it.

This is possible because of the columnar format's structure and the metadata that tracks these statistics.

#### 2. Min/Max Statistics for Each Column

When files are written in Parquet or ORC, they store min and max values for each column at various levels (row group, page). For example:

- At the file level: The Parquet or ORC file has metadata about the min/max values for each column in the entire file.
- At the row group (Parquet) or stripe (ORC) level: Min/max values are stored for each column within each row group/stripe.
- At the page level (Parquet only): Within each row group, there are even smaller chunks called pages, each with its own min/max values.

This multilevel approach means that during a read operation, the engine can quickly determine at each level (file, row group, page) whether any data meets the filter conditions. If not, that section of the data is skipped.

#### Parquet-Specific Optimizations

Parquet files are divided into row groups, and within each row group, data is stored in pages. When you query a Parquet file with a filter:

- PySpark and other engines first check the min/max statistics of each row group.
- If a row group's values are outside the filter's range, it is skipped.
- If a row group is potentially relevant, the engine then checks each page within that row group.
- By the time it reaches individual rows within a page, Parquet has already eliminated irrelevant data at multiple levels, so the amount of data read and processed is minimized.

#### ORC-Specific Optimizations

In ORC, the structure is similar but with slightly different terminology:

- Data is divided into stripes, and each stripe has metadata stored in a footer.
- ORC has a "PostScript" section, which provides file-level statistics, and each stripe has a footer with min/max values for each column.
- ORC also includes "index entries" within stripes that store statistics at smaller levels, which makes it more precise in some cases than Parquet for skipping data at finer levels.

When a query applies a filter:

- ORC checks the file-level min/max values.
- If a stripe's min/max values indicate it doesn't contain any relevant data, that stripe is skipped.
- ORC's indexing allows it to skip data within a stripe, meaning only specific portions of a stripe are read when needed.

#### Code Example: Using Predicate Pushdown with Parquet and ORC in PySpark

```python
from pyspark.sql import SparkSession

# Initialize SparkSession
spark = SparkSession.builder \
    .appName("Parquet and ORC Predicate Pushdown") \
    .getOrCreate()

# Load Parquet data with predicate pushdown
parquet_df = spark.read \
    .format("parquet") \
    .load("/data/sales_data_parquet")

# Apply filter, triggering predicate pushdown
filtered_parquet_df = parquet_df.filter("sales_amount > 1000")
filtered_parquet_df.explain()

# Load ORC data with predicate pushdown
orc_df = spark.read \
    .format("orc") \
    .load("/data/sales_data_orc")

# Apply filter, triggering predicate pushdown
filtered_orc_df = orc_df.filter("sales_amount > 1000")
filtered_orc_df.explain()
```

#### Explanation of explain() Output

By calling `.explain()`, you'll get a breakdown of the query execution plan. In the execution plan, look for:

- **PushedFilters**: This indicates that a filter has been pushed down to the data source level. For example, you might see something like:
  `PushedFilters: [GreaterThan(sales_amount,1000)]`
  This shows that the filter on `sales_amount` has been pushed down to the file read level, so only relevant data within row groups/stripes will be read.

- **Scan Details**: You'll also see a description of which partitions or row groups are being scanned, confirming that partition pruning and predicate pushdown are effectively minimizing the data read.

### Key Takeaways

- **Columnar Layout**: Parquet and ORC organize data by columns, enabling selective reads.
- **Row Group/Stripe-Level Metadata**: Statistics like min and max values for each column allow PySpark to skip irrelevant chunks at multiple levels.
- **Predicate Pushdown**: By pushing down conditions to the storage format, Parquet and ORC minimize data read at both the row group (or stripe) and page levels.

This selective reading approach is highly efficient for big data, especially when combined with partition pruning in a distributed setting like PySpark.

---

## Spark's Optimization Techniques for Query Execution

### Spark's Query Optimization Process

When you run a query in Spark, it goes through multiple stages of transformation and optimization before actual execution. The process can be divided into these key stages:

1. **Logical Plan Creation**: Spark generates a logical plan based on the user's code.
2. **Logical Optimization**: The Catalyst Optimizer transforms the logical plan by applying various rules, such as predicate and project pushdown, to reduce unnecessary data processing.
3. **Physical Plan Generation**: The optimized logical plan is converted into a physical plan, which includes specific instructions on how data will be read and processed.
4. **Physical Optimization**: Techniques like join reordering, broadcast joins, and code generation optimize the physical plan further.
5. **Execution**: Spark executes the physical plan across a distributed environment.

#### 1. Logical Plan Creation

When you define a DataFrame operation in PySpark (e.g., using `.filter()` or `.select()`), Spark first creates a logical plan based on the sequence of transformations you define. This logical plan reflects the operations Spark needs to perform but doesn't specify how Spark will carry them out physically.

For example, a simple query like:

```python
filtered_df = df.filter("year = 2022").select("sales_amount", "product_id")
```

...will initially produce a logical plan showing a filter operation followed by a projection (selection of columns), without any specific execution details.

#### 2. Logical Optimization (Catalyst Optimizer)

In the logical optimization phase, Spark applies various rules to simplify and optimize the logical plan. Key optimizations include:

**Predicate Pushdown**
Definition: Predicate pushdown pushes filtering operations as close to the data source as possible to minimize data loading.

Example: If you have a filter condition `year = 2022`, Spark tries to apply this filter directly within the data source (e.g., Parquet or ORC) to reduce the amount of data loaded.

**Project Pushdown**
Definition: Project pushdown ensures that only the necessary columns are read from the data source, avoiding extra data transfer.

Example: In our example, only `sales_amount` and `product_id` will be read, reducing I/O and memory usage.

**Constant Folding**
Definition: Constant folding simplifies expressions by pre-evaluating constant expressions during planning.

Example: If you have a calculation like `2 + 3`, Spark evaluates this during optimization, replacing it with `5` to reduce runtime computation.

**Predicate Reordering**
Definition: Spark reorders filters so that highly selective predicates (filters that reduce the most data) are applied first, reducing the data volume as quickly as possible.

Example: If you filter with `age > 18 AND country = 'USA'`, and `country = 'USA'` is more selective, Spark will evaluate it first.

#### 3. Physical Plan Generation

After logical optimization, Spark creates a physical plan that specifies how it will execute the operations across a distributed system. Here, Spark chooses specific execution strategies, including different types of joins and aggregations.

#### 4. Physical Optimization

At this stage, Spark applies optimizations to the physical plan to further improve performance. Here are some critical physical optimization techniques:

**Join Reordering and Selection of Join Strategies**
Definition: Spark reorders joins to minimize data shuffling and chooses the most efficient join strategy for the data sizes involved.

Strategies: Common join strategies include:
- **Sort-Merge Join**: Efficient for large datasets but requires both sides to be sorted.
- **Broadcast Join**: For small tables, Spark can broadcast the entire table to each node, avoiding expensive shuffles.

Example: If you join a large `orders` table with a small `products` table, Spark may choose a broadcast join for the `products` table to avoid shuffling the larger dataset.

**Broadcast Joins**
Definition: Broadcast joins distribute a smaller table across all worker nodes, enabling each node to join locally without shuffling.

Example: If `products` is small, Spark broadcasts it to all nodes, letting each worker node join it with its partition of `orders` without extra data movement.

**Repartitioning for Optimal Shuffles**
Definition: Spark may repartition data intelligently to balance the data load across nodes and reduce shuffling.

Example: Before a join, Spark might repartition a dataset by the join key to ensure each node processes balanced data chunks.

**Caching and Persistence**
Definition: Caching stores intermediate DataFrames in memory, avoiding re-computation for repeated access.

Example: If a DataFrame is used multiple times in a workflow, caching it can save time by reusing the in-memory data.

**Data Locality Awareness**
Definition: Spark tries to run tasks on nodes where the data resides (data locality), reducing network costs.

Example: When data is in HDFS, Spark assigns tasks to nodes where the data is already located.

---

## Tungsten Execution Engine and Code Generation

The Tungsten execution engine is Spark's low-level engine for generating optimized bytecode, making execution highly efficient by reducing CPU and memory overhead.

### Code Generation (Project Tungsten)
Definition: Tungsten generates optimized JVM bytecode to execute queries in a way that minimizes overhead (using Java's Unsafe API).

Example: Instead of interpreting expressions (e.g., `a + b`) at runtime, Spark generates bytecode that directly executes the computation, similar to compiled code.

### Memory Management and In-Memory Optimization
Definition: Tungsten includes custom memory management that avoids garbage collection and reduces overhead.

Example: By managing memory directly, Tungsten optimizes memory usage for large-scale operations like aggregations.

#### Example of Physical Optimizations in Action

```python
from pyspark.sql import SparkSession

# Initialize Spark session
spark = SparkSession.builder \
    .appName("Spark Optimizations") \
    .getOrCreate()

# Create example DataFrames
df_large = spark.read.parquet("/data/large_orders")
df_small = spark.read.parquet("/data/small_products")

# Join with filters and caching
df_result = df_large.filter("year = 2022") \
    .join(df_small, "product_id") \
    .select("order_id", "product_name", "sales_amount") \
    .cache()

# Trigger execution to observe the plan
df_result.explain()
```

#### Explanation of explain() Output

When you run `df_result.explain()`, Spark displays the optimized physical plan. Look for these key parts:

- **Filter Pushdown**: Look for terms like `PushedFilters: [Equals(year,2022)]`, indicating Spark pushed the filter to reduce data loading from the source.
- **Join Strategy**: If Spark chose a broadcast join, you'll see something like `BroadcastHashJoin` in the output. This indicates Spark distributed `df_small` to each node, avoiding a costly shuffle.
- **Project Pushdown**: The `.select()` projection might show as a `Project` node in the plan, which indicates Spark is reading only the required columns.
- **Whole-Stage Code Generation**: If you see `WholeStageCodegen`, Spark used Tungsten to compile the entire stage into bytecode, reducing interpretation overhead.

### Summary of Spark Optimization Techniques

- **Logical Optimization (Catalyst)**: Pushes down predicates and selects only required columns.
- **Physical Optimization**:
  - Join Reordering and Broadcast Joins for minimized shuffling.
  - Repartitioning and data locality awareness to balance loads.
  - Tungsten's in-memory management for efficient execution.
- **Code Generation (Tungsten)**: Generates optimized JVM bytecode for complex expressions, speeding up execution.

Each of these stages helps Spark process large datasets with minimal resource usage, ensuring high performance even at scale.

---

## Spark's Memory Management Techniques Within Tungsten

Spark's Tungsten execution engine is a major part of Spark's optimization strategy for memory and CPU efficiency. It's designed to address two key challenges in big data processing: memory management and CPU efficiency. Tungsten achieves these optimizations by managing memory directly, avoiding the overhead of JVM garbage collection, and by reducing the computational overhead in execution.

### Key Components of Tungsten's Memory Management

The memory management techniques within Tungsten revolve around these primary concepts:

- Off-Heap Memory Management
- Binary Storage Format for Data
- Memory Page Allocation
- Spill Management
- Task Memory Limits and Unified Memory Management

Each of these components addresses different bottlenecks associated with memory allocation, data format, and data spillovers to disk.

### 1. Off-Heap Memory Management

In traditional Java applications, objects are stored in the heap memory, which is managed by the Java Virtual Machine (JVM). The JVM's garbage collector automatically reclaims memory when objects are no longer in use. However, garbage collection can be costly in big data applications because it pauses the application while memory is reclaimed, causing latency and CPU inefficiencies.

Tungsten solves this with off-heap memory management, which avoids the JVM's garbage collector by using the Unsafe API (a lower-level API for direct memory access). Instead of storing data as Java objects on the heap, Tungsten uses direct memory allocations outside of the JVM's heap. This brings two main advantages:

- **Reduced GC Overhead**: Since off-heap memory is not subject to garbage collection, Spark can manage memory more predictably.
- **Memory Efficiency**: Without the overhead of JVM object headers, off-heap memory uses less space.

This off-heap approach is particularly useful in memory-intensive workloads because it allows Spark to directly control memory allocation and reclamation, bypassing the unpredictable behavior of JVM garbage collection.

### 2. Binary Storage Format for Data

Tungsten uses a binary format to represent data more compactly in memory. Instead of using Java objects (like `String`, `Integer`, `Double`, etc.), Spark stores data as raw binary values. Here's why this is beneficial:

- **Compact Storage**: Java objects have significant memory overhead due to object headers and alignment. By using raw binary encoding, Tungsten minimizes this overhead, storing only the essential data.
- **Optimized Access**: Binary encoding allows direct byte-level access, which is faster than navigating complex object graphs.

For example, when storing an integer array in a binary format, Tungsten can pack integers directly into memory blocks without the additional headers and pointers that typical Java objects require. This approach also allows Spark to read data in bulk, reducing the need for repeated memory allocations and data copying.

#### Row and Columnar Format

Tungsten can store data either in row format or columnar format, depending on the operation:

- **Row Format**: Data in row format is contiguous, which is efficient for row-based processing.
- **Columnar Format**: Data in columnar format is used for columnar storage formats like Parquet, allowing faster access to specific columns during aggregations and filtering.

The binary format, along with off-heap management, ensures that both formats are stored and accessed as efficiently as possible.

### 3. Memory Page Allocation

To efficiently manage off-heap memory, Tungsten uses a page-based memory management model. Here's how it works:

- **Pages**: Tungsten allocates memory in fixed-size pages (typically a few MBs each). Each page contains data for one or more records, and when a page is full, Spark allocates a new page.
- **Contiguous Storage**: By organizing data in pages, Tungsten ensures data locality, which improves CPU cache utilization and reduces memory fragmentation.
- **Tracking and Freeing Memory**: Each page is tracked by a memory manager within Tungsten. When a task finishes, all pages associated with that task can be immediately reclaimed, freeing memory in bulk instead of relying on the JVM's garbage collector.

This page-based model is especially useful in iterative algorithms or complex queries with multiple stages, as it reduces the risk of fragmentation and makes memory reclamation more predictable and efficient.

### 4. Spill Management: Handling Data That Doesn't Fit in Memory

In big data applications, it's common for datasets to exceed available memory. When this happens, Tungsten's spill management kicks in to offload some of the data to disk. Here's how Tungsten handles spills:

- **Sorting and Aggregation Spills**: During operations like sorting and aggregation, if data doesn't fit in memory, Tungsten writes intermediate results to disk in sorted or grouped format.
- **Page-Based Spilling**: Tungsten spills entire pages to disk rather than individual rows. This avoids the overhead of managing small objects and allows efficient reading and writing in bulk.
- **Prioritized Spilling**: Spark prioritizes spilling less frequently accessed data first, ensuring that high-priority data stays in memory if possible.

Spill management is essential in distributed environments where each node has limited memory. By intelligently spilling to disk, Tungsten avoids costly OutOfMemory errors and keeps tasks running, albeit at a reduced speed.

### 5. Task Memory Limits and Unified Memory Management

Spark uses a unified memory management model to allocate memory dynamically between storage (caching) and execution (task computation) based on workload needs.

- **Unified Memory Management**: Spark can adjust the boundary between storage memory (used for caching DataFrames) and execution memory (used for intermediate results of tasks). This allows Spark to use memory flexibly, optimizing for different workloads without fixed limits.
- **Task Memory Limits**: Each task in Spark is allocated a portion of the total memory, preventing any single task from monopolizing memory resources. Spark's memory manager ensures that tasks respect these limits to avoid memory contention.

Unified memory management enables Spark to maximize memory usage efficiency across various workloads. It's particularly effective in multi-tenant environments or long-running jobs where memory demand varies significantly over time.

#### Example: Viewing and Understanding Memory Usage in Spark

To see how memory is used in a Spark application and how Tungsten's memory management affects performance, you can monitor the Spark UI or access memory usage metrics programmatically.

```python
from pyspark.sql import SparkSession

# Initialize Spark session with memory settings
spark = SparkSession.builder \
    .appName("Tungsten Memory Management") \
    .config("spark.memory.fraction", "0.8") \
    .config("spark.sql.inMemoryColumnarStorage.compressed", "true") \
    .config("spark.sql.inMemoryColumnarStorage.batchSize", "10000") \
    .getOrCreate()

# Example DataFrame
df = spark.range(10000000).withColumn("value", (spark.range(10000000).id * 3).cast("int"))

# Perform an aggregation, triggering Tungsten's memory and CPU optimizations
result_df = df.groupBy("value").count()
result_df.cache()  # Caching the result to observe memory usage
result_df.show()
```

You can observe memory usage in the Spark UI under the "Storage" and "SQL" tabs. Key metrics include:

- **Storage Memory Usage**: Shows the amount of memory used by cached data.
- **Execution Memory Usage**: Displays the amount of memory used for task computation.
- **Spill Statistics**: In the "Stages" tab, you can see if any tasks spilled data to disk due to memory constraints.

### Key Takeaways from Tungsten's Memory Management

- **Off-Heap Memory** reduces garbage collection overhead, improving memory predictability and efficiency.
- **Binary Format** minimizes memory overhead by storing data compactly, reducing object allocations.
- **Page-Based Allocation** allows predictable memory management, improves CPU cache locality, and reduces fragmentation.
- **Spill Management** ensures that large datasets can be handled without OutOfMemory errors by spilling intermediate data to disk.
- **Unified Memory Management** allows Spark to dynamically balance memory between caching and execution, maximizing memory utilization.

These techniques enable Spark to handle large datasets efficiently, minimizing both memory and CPU costs.