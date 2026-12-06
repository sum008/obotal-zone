---
type: study-topic
area: Data Engineering
topic: "Schema Evolution"
source_url: "https://chatgpt.com/share/68c014f6-ecb4-800b-bd82-536901b2b5c6"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/10-other-topics
---

# Schema Evolution

**Source:** https://chatgpt.com/share/68c014f6-ecb4-800b-bd82-536901b2b5c6

---

## 1. Schema Evolution – General Context

Schema evolution refers to how a system handles changes in data structure over time without breaking existing pipelines or applications.

**Analogy:** Your data tables/files (Parquet, ORC, Delta, etc.) have a schema (columns + data types). As business needs change—new columns added, columns dropped, types changed—schema evolution is the system's ability to adapt gracefully.

### Common Scenarios

| Scenario | Example | Compatibility Concern |
|----------|---------|----------------------|
| **Adding new columns** | Add `email` to customer table | Backward: old data lacks column → must handle nulls |
| **Removing columns** | Drop deprecated `fax_number` | Forward: old pipelines may expect it |
| **Changing column types** | `int` → `bigint`, `string` → `date` | Widening safe; narrowing risks data loss |
| **Reordering columns** | Move `email` before `name` | Should be position-independent (Parquet/Delta) |
| **Nested schema changes** | `address: {city, zip}` → `address: {city, zip, country}` | Requires structural merge support |

### Why It Matters

- **Data Lakes:** Semi-structured data (JSON, logs) → new fields appear organically
- **Data Warehouses:** Analysts request new fields → schema must grow
- **ETL Pipelines:** Old jobs must not fail when schema changes
- **Key design question:** Backward compatibility, forward compatibility, or both?

---

## 2. Schema Evolution in PySpark

PySpark reads/writes Parquet, ORC, Delta, JSON, Avro—each with different evolution rules.

### Reading Files

By default, Spark infers schema or uses explicit schema:

```python
df = spark.read.parquet("s3://bucket/data/")
```

**Schema merge across files:** If files have evolved schemas (some with extra columns), enable:

```python
spark.conf.set("spark.sql.parquet.mergeSchema", "true")
```

This creates a superset schema across all files.

### Writing Files

Control schema changes on write:

```python
# Parquet
df.write.option("mergeSchema", "true").parquet("s3://bucket/data/")

# Delta Lake (more robust)
df.write.format("delta").option("mergeSchema", "true").mode("append").save("/delta/table")
```

**Without `mergeSchema`:** Append with new columns fails  
**With `mergeSchema`:** Spark unifies old + new schemas

### Delta Lake Schema Evolution (Enhanced)

```python
# Automatic evolution via DataFrame write
df.write.format("delta").option("mergeSchema", "true").mode("append").save("/delta/table")

# Explicit schema change via SQL
spark.sql("ALTER TABLE customers ADD COLUMNS (email STRING)")
```

**Delta advantages:**
- Adds new columns automatically
- Maintains old schema for backward compatibility
- Tracks schema history in transaction log (auditable)

---

## 3. PySpark Examples: Complete Schema Evolution Scenarios

### Setup

```python
from pyspark.sql import SparkSession
from pyspark.sql.types import StructType, StructField, StringType, IntegerType, LongType

spark = SparkSession.builder \
    .appName("SchemaEvolutionDemo") \
    .config("spark.sql.extensions", "io.delta.sql.DeltaSparkSessionExtension") \
    .config("spark.sql.catalog.spark_catalog", "org.apache.spark.sql.delta.catalog.DeltaCatalog") \
    .getOrCreate()
```

### Scenario 1: Base Schema (Initial Write)

```python
schema_v1 = StructType([
    StructField("customer_id", IntegerType(), True),
    StructField("name", StringType(), True)
])

data_v1 = [(1, "Alice"), (2, "Bob")]
df_v1 = spark.createDataFrame(data_v1, schema=schema_v1)

# Write as Parquet
df_v1.write.mode("overwrite").parquet("/tmp/customers_parquet")

# Write as Delta
df_v1.write.format("delta").mode("overwrite").save("/tmp/customers_delta")
```

### Scenario 2: Adding a New Column

```python
schema_v2 = StructType([
    StructField("customer_id", IntegerType(), True),
    StructField("name", StringType(), True),
    StructField("email", StringType(), True)   # NEW COLUMN
])

data_v2 = [(3, "Charlie", "c@example.com"), (4, "David", "d@example.com")]
df_v2 = spark.createDataFrame(data_v2, schema=schema_v2)

# Parquet append WITH schema merge
df_v2.write.mode("append").option("mergeSchema", "true").parquet("/tmp/customers_parquet")

# Delta append WITH schema merge
df_v2.write.format("delta").option("mergeSchema", "true").mode("append").save("/tmp/customers_delta")
```

**Result:** Old rows have `null` for `email`; new rows populated.

### Scenario 3: Removing a Column

```python
schema_v3 = StructType([
    StructField("customer_id", IntegerType(), True),
    StructField("email", StringType(), True)   # name DROPPED
])

data_v3 = [(5, "e@example.com"), (6, "f@example.com")]
df_v3 = spark.createDataFrame(data_v3, schema=schema_v3)

df_v3.write.mode("append").option("mergeSchema", "true").parquet("/tmp/customers_parquet")
df_v3.write.format("delta").option("mergeSchema", "true").mode("append").save("/tmp/customers_delta")
```

**Result:** Read returns all columns (`customer_id`, `name`, `email`); missing values are `null`.

### Scenario 4: Changing Data Type (Widening)

```python
schema_v4 = StructType([
    StructField("customer_id", LongType(), True),  # INT → LONG (widening)
    StructField("name", StringType(), True),
    StructField("email", StringType(), True)
])

data_v4 = [(10000000000, "George", "g@example.com")]
df_v4 = spark.createDataFrame(data_v4, schema=schema_v4)

df_v4.write.mode("append").option("mergeSchema", "true").parquet("/tmp/customers_parquet")
df_v4.write.format("delta").option("mergeSchema", "true").mode("append").save("/tmp/customers_delta")
```

**Note:** Widening (`int` → `long`) works. Narrowing (`long` → `int`) fails or risks data loss.

### Scenario 5: Reordering Columns

```python
schema_v5 = StructType([
    StructField("email", StringType(), True),      # MOVED FIRST
    StructField("customer_id", IntegerType(), True),
    StructField("name", StringType(), True)
])

data_v5 = [("h@example.com", 7, "Helen")]
df_v5 = spark.createDataFrame(data_v5, schema=schema_v5)

df_v5.write.mode("append").option("mergeSchema", "true").parquet("/tmp/customers_parquet")
df_v5.write.format("delta").option("mergeSchema", "true").mode("append").save("/tmp/customers_delta")
```

**Result:** Columnar formats align by name, not position—reads work correctly.

### Scenario 6: Nested Schema Evolution (Struct)

```python
# Initial nested schema
schema_nested_v1 = StructType([
    StructField("customer_id", IntegerType(), True),
    StructField("address", StructType([
        StructField("city", StringType(), True),
        StructField("zip", StringType(), True)
    ]))
])

data_nested_v1 = [(1, ("NYC", "10001"))]
df_nested_v1 = spark.createDataFrame(data_nested_v1, schema=schema_nested_v1)
df_nested_v1.write.format("delta").mode("overwrite").save("/tmp/customers_nested")

# Evolved: add country to address struct
schema_nested_v2 = StructType([
    StructField("customer_id", IntegerType(), True),
    StructField("address", StructType([
        StructField("city", StringType(), True),
        StructField("zip", StringType(), True),
        StructField("country", StringType(), True)   # NEW NESTED FIELD
    ]))
])

data_nested_v2 = [(2, ("SF", "94105", "USA"))]
df_nested_v2 = spark.createDataFrame(data_nested_v2, schema=schema_nested_v2)
df_nested_v2.write.format("delta").option("mergeSchema", "true").mode("append").save("/tmp/customers_nested")
```

**Result:** Spark merges nested structs with `mergeSchema`.

---

## 4. `mergeSchema` vs `inferSchema` – Critical Distinction

| Feature | `inferSchema` | `mergeSchema` |
|---------|---------------|---------------|
| **When used** | Read time (CSV, JSON, text) | Read/write time (Parquet, ORC, Delta) |
| **Purpose** | Detects data types | Merges different schemas across files |
| **Scope** | Single file's rows | Multiple files' metadata |
| **Example** | String → Int/Double detection | Adding `email` column in later files |
| **Default** | False (all strings) | False (schema mismatch = error) |

**Analogy:**
- `inferSchema` = "Look inside file and guess types"
- `mergeSchema` = "Look across files and merge all columns into one schema"

**Interview answer:**
> "`inferSchema` is for type inference when schema is unknown. `mergeSchema` is for schema evolution across files when columns differ."

---

## 5. Schema Drift

### Definition

Schema drift = **unexpected/uncontrolled** changes in incoming data structure over time. Unlike schema evolution (planned), drift is accidental and breaks pipelines.

### Examples

| Drift Type | Example |
|------------|---------|
| New columns appear | Yesterday: `{"id":1,"name":"Alice"}` → Today: `{"id":2,"name":"Bob","email":"bob@x.com"}` |
| Type changes | Yesterday: `"age":"30"` (string) → Today: `"age":30` (integer) |
| Name/case changes | `customerId` → `customer_id` |
| Nested structure changes | `"address":"NYC"` (string) → `"address":{"city":"NYC","zip":"10001"}` (object) |

### Why It Matters

- Pipelines fail (Spark expects string, gets int)
- Downstream systems (Redshift, Snowflake) reject mismatched data
- Data quality issues: missing values, nulls, inconsistent queries

### Schema Evolution vs Schema Drift

| Aspect | Schema Evolution | Schema Drift |
|--------|------------------|--------------|
| Nature | Controlled, expected | Uncontrolled, unexpected |
| Source | Intentional business changes | External/semi-structured sources |
| Handling | Planned migration | Defensive coding |

### Handling Schema Drift in PySpark

**1. Bronze Layer (Raw) – Allow Flexibility:**
```python
df = spark.read.option("mergeSchema", "true").parquet("s3://bucket/raw/")
```

**2. Silver/Gold Layer (Curated) – Enforce Strict Schema:**
```python
df = df.select("id", "name", "email")  # explicit projection
```

**3. Delta Lake Auto-Merge:**
```python
df.write.format("delta").option("mergeSchema", "true").mode("append").save("/delta/table")
```

**4. Schema Registry (Streaming/Kafka):**
Use Confluent Schema Registry with Avro for producer/consumer contract enforcement.

### Interview Answer for Schema Drift

> "Schema drift refers to uncontrolled, often unplanned changes in data structure over time—new columns, type changes, nested structure changes. Unlike schema evolution (intentional), schema drift is usually accidental and can break pipelines. In Spark, we handle it by allowing flexible schemas in raw zones (`mergeSchema`, inference) but enforcing strict schemas in curated zones, or using schema registries in streaming."

---

## 6. Best Practices & Interview Pointers

### Best Practices

1. **Control evolution in raw zones** — allow flexible schema capture
2. **Enforce strictly in curated zones** — Silver/Gold layers: explicit schema
3. **Schema registry for streaming** — Avro + Confluent Schema Registry
4. **Backward compatibility:** Add nullable fields (safest)
5. **Forward compatibility:** Older consumers read new data if defaults exist
6. **Type widening safe** (`int` → `long`); narrowing dangerous (`long` → `int`)

### Interview Checklist

- [ ] Define schema evolution
- [ ] Explain why it matters (data lakes, streaming, ETL)
- [ ] Techniques: `mergeSchema` (Spark/Delta), schema registry (Avro), `ALTER TABLE`
- [ ] Best practices: flexible in bronze, strict in silver/gold, nullable additions
- [ ] Distinguish `inferSchema` vs `mergeSchema`
- [ ] Define schema drift and handling strategies
- [ ] Demo: PySpark examples for add/drop/type-change/nested evolution

---

## Related Topics

- [[043-parquet-data-storage-optimization]] — Parquet schema handling
- [[079-delta-lake]] — Delta Lake schema evolution features
- [[064-delta-live-table]] — DLT schema expectations