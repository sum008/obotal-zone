---
type: study-topic
area: Data Engineering
topic: "Parquet data storage optimization"
source_url: "https://chatgpt.com/share/68aea3fd-30e8-800b-bb5c-ecb3b2a54ea0"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Parquet Data Storage Optimization

**Source:** https://chatgpt.com/share/68aea3fd-30e8-800b-bb5c-ecb3b2a54ea0

---

Apache Parquet is a columnar storage file format specifically designed for big data processing, with built-in optimizations that make reading data fast and efficient for frameworks like Apache Spark.

## How Parquet Stores Data Internally

Parquet organizes and stores data with three key principles:
1. Columnar Storage
2. Encodings
3. Metadata Indexing

### 1. Columnar Storage

Think of Parquet as a well-organized library:

Instead of storing entire rows of data together (like a traditional database), Parquet stores all the values of a column together. Imagine a library with separate shelves for each subject (columns), where all books related to a single subject are grouped together.

**Why Columnar Storage Helps:**

When Spark queries only specific columns (e.g., selecting 2 out of 100), it can jump directly to the shelves it needs, instead of scanning every row in the library. This avoids reading irrelevant data and significantly speeds up query performance.

### 2. Encodings

Each column in Parquet undergoes encoding and compression to reduce its size while preserving quick access.

#### Dictionary Encoding

Imagine a thesaurus that lists common words and assigns them a shorthand code. Instead of writing "California" multiple times in a book, you replace it with the code "C1." Parquet uses dictionary encoding to store repetitive values (e.g., state names) compactly. It builds a "dictionary" of unique values for a column and stores references to those values instead of the values themselves.

#### Run-Length Encoding (RLE)

Think of RLE as a shorthand for repeated sequences. For example, instead of writing "AAAABBBBCCCC," you write "4A, 4B, 4C." Parquet uses RLE for columns with repeated patterns, like boolean columns (true, false, true, true, ...). This makes storage smaller and reads faster.

#### Bit Packing

Imagine compressing a checklist where "Yes" is stored as 1 and "No" as 0. Instead of wasting space on full words, you write a compact binary sequence like "1101." Parquet represents data like this to save space and improve read efficiency.

### 3. Metadata Indexing

Parquet is obsessive about keeping track of where data is stored and what it looks like. This is like a detailed table of contents for the library, which tells you exactly where to find every piece of information.

#### Row Groups

Data in Parquet is divided into row groups (chunks of rows). Each row group contains all the columns for a subset of rows. Think of row groups as chapters in a book. If you're searching for something, you don't read the whole book—you just open the relevant chapter.

#### Column Chunks

Within each row group, columns are divided into column chunks. These chunks hold all the data for a specific column in that row group. Imagine a chapter in a book, where all the content is split into sections based on topics.

#### Page Structure

Each column chunk is further split into pages, which are the smallest unit of data in Parquet. Pages are like paragraphs in a section, helping Spark read small, focused parts of the data without loading everything at once.

#### Index Pages

Parquet stores min/max values for each column in every page. This is like having bookmarks that tell you where the relevant part of a chapter begins and ends. For instance, if you're looking for sales data for 2023, Spark can skip all pages where the dates are outside 2023, thanks to these index pages.

### Parquet's Metadata Magic

Parquet uses a footer at the end of the file, which stores a detailed map of where everything is:
- Schema (the structure of the data)
- Row group boundaries
- Column-level stats (e.g., min, max, number of nulls)

Spark uses this metadata for **predicate pushdown**—filtering rows before reading them into memory. For example, if your query looks for a specific customer ID, Spark can skip row groups or pages that don't match.

### Why This Is Optimized for Spark

| Optimization | Benefit |
|--------------|---------|
| Efficient Columnar Reads | Spark's vectorized processing can load entire column chunks into memory for fast computation |
| Skipping Irrelevant Data | Thanks to columnar storage and metadata, Spark reads only the columns and rows it needs |
| Reduced I/O | Compression and encoding minimize the amount of data Spark has to transfer from disk |
| Parallel Processing | Row groups are independent, allowing Spark to process them in parallel across nodes |

---

## How Spark Reads Parquet Files: Step-by-Step

### 1. Spark Initiates a Query

When you run a query in Spark that reads a Parquet file, Spark's execution engine:
1. Parses your query into a logical plan.
2. Optimizes the logical plan using Catalyst Optimizer.
3. Generates a physical execution plan.

For Parquet, Spark ensures that it reads only the necessary columns and rows by leveraging Parquet's columnar storage and metadata.

### 2. Metadata Discovery

**Step 1: Spark Reads the Footer:**
Spark first reads the footer of the Parquet file (stored at the end). This footer contains:
- Row group boundaries
- Column chunk locations
- Min/max statistics for columns (for each page)

**Step 2: Predicate Pushdown:**
If your query has filters (e.g., `WHERE year = 2023`), Spark examines the min/max statistics in the footer to determine which row groups or pages to skip.

For example:
- If `year` in one row group has min=2010 and max=2020, Spark skips that group for `year = 2023`.

*Analogy: It's like a librarian checking the table of contents and skipping irrelevant chapters based on what you're searching for.*

### 3. Column Pruning

Spark uses columnar reading to fetch only the columns specified in the query. For instance:

```
Query: SELECT customer_id, total_sales FROM sales_data
Action: Spark reads only the column chunks for customer_id and total_sales.
```

**Why this helps:** By avoiding irrelevant columns, Spark reduces the amount of data loaded into memory, improving speed and reducing I/O.

### 4. Parallel Processing with Row Groups

Spark divides Parquet files into row groups and assigns each row group to a task in its cluster. Each row group is processed independently.

**Example:**
- A Parquet file has 10 row groups.
- If your cluster has 10 workers, each worker processes one row group in parallel, increasing throughput.

*Analogy: Imagine 10 librarians simultaneously processing different chapters of a book, each working on their own shelf without interference.*

### 5. Reading Data with Vectorized I/O

Once Spark determines the relevant columns and row groups, it uses vectorized reading to process data more efficiently:
- Instead of processing one value at a time, Spark loads batches of values (vectors) into memory.
- This is significantly faster because modern CPUs can process arrays of data in parallel.

**Why vectorization is fast:** CPUs are like assembly lines—they're optimized for handling batches of items, not one at a time. Vectorized reading ensures the CPU stays busy with continuous data streams.

### 6. Decoding and Decompression

As Spark reads column chunks, it:
1. **Decompresses the data:** Parquet supports codecs like Snappy, GZIP, and Zstandard. Spark decompresses these on the fly.
2. **Decodes Encodings:**
   - If Parquet used dictionary encoding, Spark maps the codes back to their original values.
   - If run-length encoding (RLE) was used, Spark reconstructs repeated values.

**Efficiency Boost:** Compression and encoding reduce storage size, while Spark's ability to decode them quickly ensures seamless processing.

### 7. Predicate Evaluation

Even after predicate pushdown, some row groups/pages might still contain irrelevant rows.

For example:
- Spark selects row groups where `year = 2023`, but the row group may contain rows for both 2022 and 2023.
- Spark evaluates the filter condition (`year = 2023`) in memory after loading the relevant data. This further reduces the data passed to subsequent stages of the query.

*Analogy: A librarian pulls out a stack of books from a chapter and only keeps the pages relevant to your question.*

---

## Optimizations Specific to Spark

### Broadcast Joins

When joining a small dataset (like a lookup table) with a large Parquet file, Spark broadcasts the smaller dataset to all workers. This avoids shuffling the large dataset across the cluster.

### Partition Pruning

If your Parquet dataset is partitioned (e.g., by year/month), Spark uses the partition structure to skip entire directories. For instance:

```
Query: WHERE year = 2023
Action: Spark reads only the directory year=2023/.
```

### Caching Intermediate Results

Spark can cache Parquet data in memory after an initial read. Subsequent operations reuse this cached data, avoiding repeated disk reads.

### Schema Evolution

Spark handles schema changes in Parquet files gracefully. If a new column is added, Spark sets its value to null for older rows, ensuring backward compatibility.

---

## How Spark Handles Schema Evolution

### What is Schema Evolution?

Schema evolution means that the structure of your dataset can change over time:
- Adding new columns
- Removing columns
- Changing column names
- Changing data types (sometimes)
- Reordering columns

Since big data pipelines often ingest logs or transactional data that evolve, Spark + Parquet needs to handle these changes gracefully.

### How Spark Deals with Schema Evolution in Parquet

#### 1. Adding New Columns

- Parquet files store the schema in the footer.
- If a new column is added in later files, Spark merges schemas across files.
- For older files without the new column, Spark fills it with `null` values.

**Example:**
```
File1 schema: (id, name)
File2 schema: (id, name, age)
Spark combined schema: (id, name, age)
Rows from File1 → (id, name, null) for age.
```

#### 2. Dropping Columns

If a column is missing in later files, Spark just won't find it in the schema. When merging:
- Spark only uses the columns that exist in any file.
- Queries asking for the dropped column will return `null` for newer files.

#### 3. Reordering Columns

Column order in Parquet doesn't matter, because:
- Parquet is columnar and self-describes each column.
- Spark resolves columns by name, not by position.
- So even if the order changes across files, Spark aligns them correctly.

#### 4. Changing Data Types

This is trickier:
- Spark does schema merging with type promotion where possible.
- Example: `int` → `long` or `float` → `double` is allowed.
- But incompatible changes (e.g., `string` → `int`) can cause errors unless explicitly cast.

#### 5. Schema Merging

By default, Spark does **not** automatically merge schemas (to avoid overhead). You need to enable it:

```python
spark.read.option("mergeSchema", "true").parquet("path/to/data")
```

Or globally in config:
```python
spark.conf.set("spark.sql.parquet.mergeSchema", "true")
```

When enabled, Spark:
1. Reads all file footers
2. Collects schemas
3. Merges them into a unified schema

⚠️ **Downside:** This can be expensive if you have thousands of files.

#### 6. Partitioned Tables and Schema Evolution

If your Parquet dataset is partitioned (e.g., `year=2022/`, `year=2023/`):
- Spark can evolve schema per partition.
- During a query, Spark merges schemas across partitions.
- Useful when new fields appear year-over-year.

#### 7. Writing with Evolved Schemas

When writing data:
- If you overwrite (`mode("overwrite")`), Spark writes only the new schema.
- If you append (`mode("append")`), Spark enforces that the schema of new data matches the existing table (unless you enable evolution-aware options).
- For managed tables (Hive metastore/Delta), Spark checks consistency against the catalog schema.

### Example

Suppose you have two Parquet files:

**data1.parquet:**
```
id: int
name: string
```

**data2.parquet:**
```
id: int
name: string
age: int
```

**Query:**
```python
df = spark.read.option("mergeSchema", "true").parquet("data/")
df.show()
```

**Result schema:**
```
root
 |-- id: integer (nullable = true)
 |-- name: string (nullable = true)
 |-- age: integer (nullable = true)
```

Rows from `data1.parquet` → `age = null`.

### Key Takeaways

- Spark reads Parquet schemas from file footers and can merge them.
- New columns → `null` for older files.
- Dropped columns → `null` for newer files if queried.
- Column order doesn't matter (resolved by name).
- Type promotion works in some cases.
- Schema merging can be expensive—use carefully.