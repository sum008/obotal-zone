---
type: study-topic
area: Data Engineering
topic: "PySpark: Unpersist"
source_url: "https://chatgpt.com/share/6886fa8e-fdb4-800b-8ade-2e03500567db"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Unpersist

**Source:** https://chatgpt.com/share/6886fa8e-fdb4-800b-8ade-2e03500567db

---

## How to Uncache/Unpersist in PySpark

To remove a DataFrame from memory/disk cache, use the `.unpersist()` method.

### Syntax

```python
df.unpersist()
```

### Optional Parameter

```python
df.unpersist(blocking=True)
```

- **`blocking=True`**: Waits until unpersist is complete before proceeding (useful in DAG-heavy pipelines)

---

## Difference Between `uncache` and `unpersist`

| Method | Exists in PySpark? | Use Case |
|--------|-------------------|----------|
| `df.unpersist()` | ✅ Yes | For DataFrames |
| `df.uncache()` | ❌ No | Does not exist |
| `spark.catalog.uncacheTable("table_name")` | ✅ Yes | For cached SQL tables |

> **Note:** If you're thinking in terms of Spark SQL `CACHE TABLE`, use `spark.catalog.uncacheTable("table_name")` to uncache a cached table.

---

## Common Usage Example

```python
df = spark.read.parquet("s3://bucket/data/")
df.cache()     # or df.persist()
df.count()     # triggers caching

# ... use df in multiple operations ...

# Later when you're done using it
df.unpersist()
```

---

## Important Notes

1. **Works with all storage levels**: If you used `.persist(StorageLevel.DISK_ONLY)` or `.persist(StorageLevel.MEMORY_AND_DISK)`, `.unpersist()` still works to remove from both memory and disk.

2. **Memory leak risk**: If you forget to call `unpersist()`, the DataFrame remains cached for the lifetime of the Spark application, potentially wasting memory.

3. **Automatic cleanup**: When a DataFrame goes out of scope and is garbage collected, Spark will eventually clean up the cached data, but it's better to explicitly call `unpersist()` for predictable memory management.

---

## Storage Levels Reference

| Storage Level | Description |
|---------------|-------------|
| `MEMORY_ONLY` | Store in memory as deserialized Java objects |
| `MEMORY_AND_DISK` | Store in memory; spill to disk if doesn't fit |
| `MEMORY_ONLY_SER` | Store in memory as serialized Java objects |
| `MEMORY_AND_DISK_SER` | Store serialized; spill to disk if doesn't fit |
| `DISK_ONLY` | Store only on disk |
| `OFF_HEAP` | Store in off-heap memory (requires config) |

All of these are cleaned up by `.unpersist()`.