---
type: study-topic
area: Data Engineering
topic: "Delta Live Tables"
source_url: "https://chatgpt.com/share/685f7e69-e1f8-8001-9d6f-6f9a601dde84"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# Delta Live Tables

**Source:** https://chatgpt.com/share/685f7e69-e1f8-8001-9d6f-6f9a601dde84

---

## Overview

**Delta Live Tables (DLT)** is a declarative framework for building reliable, maintainable, and testable data pipelines on Databricks. It shifts from imperative "how to process" to declarative "what data to produce" — you define the desired end state (tables, transformations, expectations), and DLT handles the orchestration, dependency resolution, incremental processing, and data quality enforcement.

---

## Key Concepts

### 1. Declarative Pipeline Definition

Instead of writing orchestration code (Airflow DAGs, Spark jobs with manual scheduling), you define tables and their relationships:

```python
import dlt
from pyspark.sql.functions import col, current_timestamp

# Source table - raw ingestion
@dlt.table(
    comment="Raw customer data from landing zone",
    table_properties={"quality": "bronze"}
)
def customers_bronze():
    return spark.readStream.format("cloudFiles") \
        .option("cloudFiles.format", "json") \
        .load("/mnt/landing/customers")

# Transformed table - silver layer
@dlt.table(
    comment="Cleaned and validated customer data",
    table_properties={"quality": "silver"}
)
@dlt.expect("valid_customer_id", "customer_id IS NOT NULL")
@dlt.expect_or_drop("valid_email", "email LIKE '%@%'")
def customers_silver():
    return dlt.read_stream("customers_bronze") \
        .select("customer_id", "email", "name", "created_at") \
        .withColumn("processed_at", current_timestamp())

# Aggregated table - gold layer
@dlt.table(
    comment="Customer summary for analytics",
    table_properties={"quality": "gold"}
)
def customer_summary():
    return dlt.read("customers_silver") \
        .groupBy("customer_id") \
        .agg({"email": "count"})
```

---

### 2. Three Table Types

| Table Type | Syntax | Use Case | Refresh Behavior |
|------------|--------|----------|------------------|
| **Live Table** | `@dlt.table` | Materialized result, fully managed by DLT | Incremental (default) or full refresh |
| **View** | `@dlt.view` | Logical transformation, not materialized | Recomputed on each query |
| **Streaming Table** | `@dlt.table` with `read_stream` | Append-only ingestion from streaming sources | Incremental streaming |

---

### 3. Data Quality Expectations

Built-in data quality enforcement with three severity levels:

```python
@dlt.table
@dlt.expect("not_null_id", "id IS NOT NULL")                    # Warn only
@dlt.expect_or_drop("valid_range", "value BETWEEN 0 AND 100")  # Drop violating rows
@dlt.expect_or_fail("critical_check", "revenue > 0")           # Fail pipeline
def sales_clean():
    return dlt.read_stream("sales_raw")
```

- **`expect`**: Logs violation as warning, keeps row
- **`expect_or_drop`**: Drops rows that violate condition
- **`expect_or_fail`**: Fails the pipeline update if any row violates condition

---

### 4. Incremental Processing

DLT automatically determines incremental vs. full refresh based on source:

```python
# Streaming source → incremental by default
@dlt.table
def streaming_ingest():
    return spark.readStream.format("kafka").load()

# Static source → full refresh unless configured
@dlt.table
def static_lookup():
    return spark.read.format("delta").load("/mnt/lookup/codes")

# Force incremental with apply_changes for CDC
dlt.apply_changes(
    target="customers_silver",
    source="customers_cdc",
    keys=["customer_id"],
    sequence_by="updated_at",
    apply_as_deletes=col("operation") == "DELETE",
    except_column_list=["operation", "updated_at"]
)
```

---

### 5. Pipeline Configuration (YAML)

```yaml
# pipeline.yaml
name: "customer_analytics_pipeline"
catalog: "main"
schema: "analytics"
configuration:
  # Cluster configuration
  clusters:
    - label: "default"
      node_type_id: "i3.xlarge"
      num_workers: 4
    - label: "maintenance"
      node_type_id: "i3.2xlarge"
      num_workers: 2
  
  # Data quality
  expectations:
    strict_mode: false  # fail on expect_or_fail
  
  # Storage
  storage: "/mnt/delta/live_tables"

libraries:
  - notebook:
      path: "./dlt_pipeline.py"
```

---

## CDC with `apply_changes`

Delta Live Tables provides first-class support for Change Data Capture:

```python
# SCD Type 1 (overwrite)
dlt.apply_changes(
    target="customers",
    source="cdc_feed",
    keys=["customer_id"],
    sequence_by="event_timestamp",
    apply_as_deletes=col("op") == "d",
    stored_as_scd_type=1
)

# SCD Type 2 (history preserved)
dlt.apply_changes(
    target="customers_scd2",
    source="cdc_feed",
    keys=["customer_id"],
    sequence_by="event_timestamp",
    apply_as_deletes=col("op") == "d",
    stored_as_scd_type=2,
    track_history_column_list=["email", "address", "phone"],
    track_history_except_column_list=["updated_at", "op"]
)
```

---

## Comparison: DLT vs Traditional Orchestration

| Aspect | Traditional (Airflow + Spark) | Delta Live Tables |
|--------|------------------------------|-------------------|
| **Definition** | Imperative DAGs + job code | Declarative table definitions |
| **Dependency Management** | Manual (task dependencies) | Automatic (lineage from reads) |
| **Incremental Processing** | Manual watermark/checkpoint | Automatic (built-in) |
| **Data Quality** | Custom validation code | Built-in expectations |
| **CDC/SCD** | Custom merge logic | `apply_changes` API |
| **Monitoring** | Separate tools | Built-in UI + event log |
| **Schema Evolution** | Manual handling | Automatic with `mergeSchema` |
| **Testing** | Separate test pipelines | `dlt` functions testable in notebooks |

---

## Monitoring & Observability

### Event Log Query

```sql
-- View pipeline events
SELECT * FROM event_log 
WHERE pipeline_id = 'your_pipeline_id'
ORDER BY timestamp DESC;

-- Check data quality metrics
SELECT * FROM data_quality_metrics
WHERE pipeline_id = 'your_pipeline_id';
```

### System Tables

```sql
-- Table lineage
SELECT * FROM system.information_schema.table_lineage
WHERE target_table_name = 'customer_summary';

-- Pipeline run history
SELECT * FROM system.databricks.pipeline_runs
WHERE pipeline_name = 'customer_analytics_pipeline';
```

---

## Best Practices

1. **Layer Architecture**: Bronze (raw) → Silver (cleaned) → Gold (business-ready)
2. **Use Expectations Liberally**: Define data contracts at each layer
3. **Streaming for Ingestion, Batch for Transforms**: Mix streaming tables (source) with batch tables (aggregations)
4. **Partition Gold Tables**: Optimize for query patterns
5. **Use Views for Intermediate Logic**: Don't materialize every transformation
6. **Configure Appropriate Clusters**: Separate maintenance cluster for VACUUM/OPTIMIZE
7. **Enable Photon**: For better performance on batch workloads

---

## Common Patterns

### Pattern: Multi-hop Streaming

```python
@dlt.table
def raw_events():
    return spark.readStream.format("kafka").load()

@dlt.table
def parsed_events():
    return dlt.read_stream("raw_events") \
        .select(from_json(col("value"), schema).alias("data")) \
        .select("data.*")

@dlt.table
def enriched_events():
    return dlt.read_stream("parsed_events") \
        .join(dlt.read("dim_customers"), "customer_id")
```

### Pattern: Late-arriving Data Handling

```python
@dlt.table
def events_with_watermark():
    return dlt.read_stream("raw_events") \
        .withWatermark("event_time", "2 hours") \
        .groupBy(window("event_time", "1 hour"), "event_type") \
        .count()
```

---

## Summary

| Feature | Benefit |
|---------|---------|
| **Declarative** | Focus on *what*, not *how* |
| **Auto Lineage** | No manual DAG maintenance |
| **Built-in Quality** | Expectations as first-class citizens |
| **CDC/SCD Native** | `apply_changes` handles complexity |
| **Incremental by Default** | Efficient processing without config |
| **Unified Monitoring** | Single pane for pipeline health |
| **SQL + Python** | Use preferred language |

Delta Live Tables transforms data pipeline development from orchestration-heavy engineering to declarative data modeling — enabling faster iteration, better reliability, and built-in data quality.

---

*Reconstructed from Databricks documentation and DLT best practices since original export was incomplete.*