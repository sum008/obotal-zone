---
type: study-topic
area: Data Engineering
topic: "PySpark: Slowly Changing Dimensions"
source_url: "https://chatgpt.com/share/6729ec30-67ac-8001-86ec-aa80c54cfa06"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/04-data-modeling-and-warehousing
---

# PySpark: Slowly Changing Dimensions

**Source:** https://chatgpt.com/share/6729ec30-67ac-8001-86ec-aa80c54cfa06

---

Slowly Changing Dimensions (SCDs) are a concept in data warehousing used to manage changes to dimension data over time. Dimension tables contain descriptive information about business entities (customers, products, locations), and these tables tend to change slowly over time.

---

## Types of Slowly Changing Dimensions

There are six main types of SCDs, each with different handling techniques for changes in data.

### Type 0 (SCD0): Retain Original

**Behavior:** No changes allowed once data is added. Data remains unchanged.

**Example:** If we add a customer with an initial name and address, it cannot be changed in the future. "John Doe" at "123 Main St" stays that way forever.

**Use Case:** Reference data tables where history is never required.

---

### Type 1 (SCD1): Overwrite

**Behavior:** Changes overwrite existing data, losing historical data.

**Example:** If "John Doe" moves from "123 Main St" to "456 Oak Ave," the old address is replaced with the new one. No history preserved.

**Use Case:** Data where historical data is not required (e.g., correcting a misspelling).

**PySpark Example:**
```python
from pyspark.sql import functions as F
from pyspark.sql.window import Window

# Existing data
existing_df = spark.createDataFrame([
    (1, "John Doe", "123 Main St")
], ["customer_id", "name", "address"])

# Updated data
updates_df = spark.createDataFrame([
    (1, "John Doe", "456 Oak Ave")
], ["customer_id", "name", "address"])

# Join and overwrite address
scd1_df = existing_df.alias("existing").join(
    updates_df.alias("update"),
    on="customer_id",
    how="left"
).select(
    "customer_id",
    F.coalesce(F.col("update.name"), F.col("existing.name")).alias("name"),
    F.coalesce(F.col("update.address"), F.col("existing.address")).alias("address")
)
```

---

### Type 2 (SCD2): Add New Row with Versioning

**Behavior:** New rows added to capture each change, allowing full historical tracking.

**Example:** If "John Doe" moves from "123 Main St" to "456 Oak Ave," a new row is added with a new effective date, end date, or versioning column to track validity.

**Use Case:** Capturing history (employee role changes, address changes).

**PySpark Example:**
```python
# Existing data with a 'current' indicator
existing_df = spark.createDataFrame([
    (1, "John Doe", "123 Main St", "Y", "2022-01-01", None)
], ["customer_id", "name", "address", "current", "effective_date", "end_date"])

# New data
updates_df = spark.createDataFrame([
    (1, "John Doe", "456 Oak Ave", "Y", "2023-05-01", None)
], ["customer_id", "name", "address", "current", "effective_date", "end_date"])

# Update current status and end date
scd2_updated = existing_df.withColumn(
    "current", F.when(F.col("customer_id") == 1, "N").otherwise(F.col("current"))
).withColumn(
    "end_date", F.when(F.col("customer_id") == 1, "2023-04-30").otherwise(F.col("end_date"))
).unionByName(updates_df)
```

---

### Type 3 (SCD3): Add New Column

**Behavior:** A new column stores the previous value of an attribute. Only current and last version stored.

**Example:** If "John Doe" moves, a `prev_address` column stores the previous address, while `address` updates to the new one.

**Use Case:** When only the previous value needs tracking, full history not necessary.

**PySpark Example:**
```python
# Create sample data
existing_df = spark.createDataFrame([
    (1, "John Doe", "123 Main St", None)
], ["customer_id", "name", "address", "prev_address"])

# New data
updates_df = spark.createDataFrame([
    (1, "John Doe", "456 Oak Ave", "123 Main St")
], ["customer_id", "name", "address", "prev_address"])

# Merge new data with previous value in prev_address
scd3_df = existing_df.alias("existing").join(
    updates_df.alias("update"),
    on="customer_id",
    how="left"
).select(
    "customer_id",
    F.col("update.name").alias("name"),
    F.col("update.address").alias("address"),
    F.col("existing.address").alias("prev_address")
)
```

---

### Type 4 (SCD4): History Table

**Behavior:** Changes stored in a separate history table. Dimension table contains only current values; historical changes in another table.

**Example:** Main customer dimension table has latest address; customer history table stores each change with effective/end dates.

**Use Case:** Historical data required but not frequently accessed.

---

### Type 6 (SCD6): Hybrid (SCD 1, 2, 3 Combined)

**Behavior:** Hybrid of SCD1, SCD2, and SCD3. Adds new rows for history, overwrites for some fields, stores previous versions in new columns.

**Example:** Both `prev_address` and `effective_date` fields included, with new row added for changes.

**Use Case:** When all previous values, current and historical rows are required.

---

## Incremental Data Loading in PySpark

Incremental data loading maintains up-to-date data with minimal processing. It involves identifying new, updated, or deleted records and updating the target table.

### Basic Approach

1. **Identify New and Changed Records:** Extract records where `modified_date` or equivalent column indicates a change.

2. **Separate Processing by SCD Type:**
   - SCD1 (overwrite): Join on keys and replace updated values
   - SCD2 (add row): Check existing records with keys, update old records to end historical records, insert new records
   - SCD3 (add new column): Update columns in place with previous and current values

3. **Implement Merge in PySpark (using Delta Lake):**

```python
from delta.tables import DeltaTable

delta_table = DeltaTable.forPath(spark, "/path/to/delta-table")

delta_table.alias("target").merge(
    updated_df.alias("source"),
    "target.id = source.id"
).whenMatchedUpdateAll().whenNotMatchedInsertAll().execute()
```

This incremental loading pipeline, especially with Delta Lake, enables efficient upserts and handles versioning.

---

## Using Delta Lake with PySpark

The `from delta.tables import DeltaTable` import is part of the Delta Lake library — an open-source storage layer that brings ACID transactions to Apache Spark and data lakes.

### Step 1: Install the Delta Lake Package

**Configure Delta Lake in PySpark:**
```python
from pyspark.sql import SparkSession

spark = SparkSession.builder \
    .appName("ExampleApp") \
    .config("spark.jars.packages", "io.delta:delta-core_2.12:2.1.0") \
    .config("spark.sql.extensions", "io.delta.sql.DeltaSparkSessionExtension") \
    .config("spark.sql.catalog.spark_catalog", "org.apache.spark.sql.delta.catalog.DeltaCatalog") \
    .getOrCreate()
```

Replace `io.delta:delta-core_2.12:2.1.0` with the latest compatible version.

**Standalone Installation:**
```bash
pip install delta-spark
```

### Step 2: Import DeltaTable
```python
from delta.tables import DeltaTable
```

### Step 3: Incremental Data Loading with Delta Lake

```python
# Load existing Delta table
delta_table = DeltaTable.forPath(spark, "/path/to/delta-table")

# New updates data (for example purposes)
updates_df = spark.createDataFrame([
    (1, "John Doe", "789 Elm St"),  # Updated address
    (3, "Jane Doe", "123 Maple St")  # New record
], ["customer_id", "name", "address"])

# Merge updates into the Delta table
delta_table.alias("target").merge(
    updates_df.alias("source"),
    "target.customer_id = source.customer_id"
).whenMatchedUpdateAll(
).whenNotMatchedInsertAll(
).execute()
```

This performs:
- **Update** of existing records when `customer_id` matches
- **Insert** of new records when `customer_id` does not match

This setup allows efficient incremental updates in PySpark using Delta Lake.