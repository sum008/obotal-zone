---
type: study-topic
area: Data Engineering
topic: "PySpark: Delta Table"
source_url: "https://chatgpt.com/share/6729ebff-f2ac-8001-9908-3551bd47d45a"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# PySpark: Delta Table

**Source:** https://chatgpt.com/share/6729ebff-f2ac-8001-9908-3551bd47d45a

---

## Overview

A **Delta Table** is a storage layer that adds transaction capabilities to Apache Spark. It's part of the **Delta Lake** framework and helps manage data lakes by providing ACID (Atomicity, Consistency, Isolation, Durability) transactions, schema evolution, and versioning. Delta Lake allows users to write, update, and delete data, making it reliable for incremental data processing and analytical queries.

In PySpark, Delta Lake is integrated through the `delta-spark` library, which allows you to create and manage Delta Tables.

---

## Key Features of Delta Table

| Feature | Description |
|---------|-------------|
| **ACID Transactions** | Ensures data reliability during concurrent operations. |
| **Schema Enforcement & Evolution** | Maintains consistency by allowing schema changes over time. |
| **Time Travel** | Allows querying historical data versions. |
| **Data Lineage** | Keeps track of data changes with an audit history. |

---

## Example: Delta Table in PySpark

### Setup

```bash
pip install pyspark
pip install delta-spark
```

### Code Example

#### Import Libraries

```python
from pyspark.sql import SparkSession
from delta.tables import DeltaTable
from pyspark.sql.functions import *
```

#### Initialize Spark Session with Delta Support

```python
spark = SparkSession.builder \
    .appName("DeltaTableExample") \
    .config("spark.sql.extensions", "io.delta.sql.DeltaSparkSessionExtension") \
    .config("spark.sql.catalog.spark_catalog", "org.apache.spark.sql.delta.catalog.DeltaCatalog") \
    .getOrCreate()
```

#### Create Sample DataFrame

```python
data = [
    (1, "Alice", 29),
    (2, "Bob", 35),
    (3, "Cathy", 25)
]
columns = ["id", "name", "age"]
df = spark.createDataFrame(data, columns)
```

#### Write DataFrame to Delta Table

```python
df.write.format("delta").mode("overwrite").save("/tmp/delta_table")
```

#### Read Data from Delta Table

```python
delta_df = spark.read.format("delta").load("/tmp/delta_table")
delta_df.show()
```

**Output:**

```text
+---+-----+---+
| id| name|age|
+---+-----+---+
|  1|Alice| 29|
|  2|  Bob| 35|
|  3|Cathy| 25|
+---+-----+---+
```

#### Updating Data in Delta Table

```python
delta_table = DeltaTable.forPath(spark, "/tmp/delta_table")
delta_table.update(
    condition="id = 1",
    set={"age": "31"}  # Change Alice's age to 31
)
```

#### Deleting Data from Delta Table

```python
delta_table.delete("id = 3")  # Remove record where id is 3 (Cathy)
```

#### Reading Updated Delta Table

```python
delta_df = spark.read.format("delta").load("/tmp/delta_table")
delta_df.show()
```

**Updated Output:**

```text
+---+-----+---+
| id| name|age|
+---+-----+---+
|  1|Alice| 31|
|  2|  Bob| 35|
+---+-----+---+
```

### Explanation

- **Write:** Initial data is written to Delta format, enabling transactional operations.
- **Read:** Reads data from the Delta Table.
- **Update:** Changes specific values in the Delta Table transactionally.
- **Delete:** Removes records based on conditions.

---

## Delta Table vs. Data Lake vs. Delta Lake

### What is a Data Lake?

A data lake is a repository for storing large volumes of raw, unprocessed data. It usually consists of files in various formats (JSON, CSV, Parquet) in distributed storage (AWS S3, Azure Data Lake Storage, HDFS). While a data lake can store massive amounts of data, it lacks critical features:

| Limitation | Description |
|------------|-------------|
| No ACID Transactions | Difficult to guarantee consistency with concurrent reads/writes. |
| No Schema Enforcement | Doesn't validate schema when files are added/updated. |
| No Historical Versioning | Can't easily track data changes over time. |

### What is Delta Lake?

Delta Lake is an open-source storage layer that sits **on top of a data lake** and addresses these limitations by adding:
- **ACID Transactions:** Atomic operations — each operation completes fully or not at all.
- **Schema Enforcement & Evolution:** Validates data fits predefined schema.
- **Data Versioning (Time Travel):** Stores historical versions for querying past states.

### What is a Delta Table?

A Delta Table is a data structure **within Delta Lake**. It combines the benefits of a data lake and data warehouse:

| Aspect | Description |
|--------|-------------|
| **Data Format** | Stores data in Parquet format with extra logs for transaction management. |
| **Transaction Logs** | Every change (insert, update, delete) recorded in a transaction log for ACID compliance. |

### Data Structure Example

**Customer Delta Table:**

| CustomerID | Name | Age | LastPurchaseDate |
|------------|------|-----|------------------|
| 1 | Alice | 30 | 2024-10-01 |
| 2 | Bob | 25 | 2024-10-02 |
| 3 | Charlie | 35 | 2024-10-05 |

**Transaction Log Entry:**

```text
{ "operation": "UPDATE", "timestamp": "2024-10-10", "details": {"CustomerID": 1, "Age": 31} }
```

**Time Travel:** Query data as it appeared at a specific point in time via transaction log.

---

## Key Differences: Data Lake vs. Delta Lake

| Feature | Data Lake | Delta Lake |
|---------|-----------|------------|
| **Storage Format** | Raw formats (CSV, JSON, Parquet) | Parquet with transaction logs |
| **ACID Transactions** | Not supported | Supported |
| **Schema Enforcement** | Limited | Enforced, with schema evolution support |
| **Versioning** | Not available | Version control with time travel |
| **Data Mutability** | Mostly append-only | Supports updates and deletes |
| **Query Performance** | Can be slow without optimization | Optimized with indexing and caching |

---

## Practical Use Case: E-Commerce Order Tracking

| Approach | Behavior |
|----------|----------|
| **Data Lake** | Every update (e.g., changing order status) requires reprocessing entire dataset or risks inconsistency. |
| **Delta Lake** | Update order status on specific records, delete cancelled orders, track changes over time via ACID and time travel. |

---

## Where Are Transaction Logs Stored?

When using Delta Lake with Parquet as the underlying storage format, transaction logs and metadata are stored in a special folder within the Delta Table's storage directory: **`_delta_log`**.

### Storage Structure

```
delta_table/
├── part-00000-abc123.parquet       # Data file in Parquet format
├── part-00001-def456.parquet       # Another data file
└── _delta_log/                     # Folder containing transaction logs and metadata
    ├── 00000000000000000001.json   # First transaction log file (JSON)
    ├── 00000000000000000002.json   # Second transaction log file (JSON)
    ├── 00000000000000000003.json   # Third transaction log file (JSON)
    ├── 00000000000000000003.checkpoint.parquet  # Checkpoint file
```

### File Contents

| File Type | Purpose |
|-----------|---------|
| **JSON Files** | Store individual transaction records (additions, deletions, updates). |
| **Checkpoint Parquet Files** | Consolidated snapshots of table state, allowing Delta Lake to skip old JSON logs when reading. |
| **Data Files (Parquet)** | Actual data, stored separately from `_delta_log`. |

### How Delta Lake Uses Transaction Logs

1. Reads from the latest **checkpoint file** (if available) — snapshot up to a certain transaction.
2. Reads subsequent **JSON transaction files** to apply recent changes.
3. Result: consistent, up-to-date view of the Delta Table.

---

## Summary

Delta Tables in Delta Lake help manage data lakes more effectively by providing structured, reliable, and versioned data — combining the benefits of both data lakes and data warehouses. The `_delta_log` directory maintains transaction history, enabling ACID guarantees, time travel, and schema evolution on top of standard Parquet storage.