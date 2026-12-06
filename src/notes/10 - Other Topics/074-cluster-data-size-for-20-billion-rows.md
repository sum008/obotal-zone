---
type: study-topic
area: Data Engineering
topic: "Cluster: Data Size Estimation for Billions of Rows"
source_url: "https://chatgpt.com/share/6888d8fb-5aa4-800b-b7b6-86a18be2eefa"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/10-other-topics
---

# Cluster: Data Size Estimation for Billions of Rows

**Source:** https://chatgpt.com/share/6888d8fb-5aa4-800b-b7b6-86a18be2eefa

---

## General Estimation Formula

```
Data Size = Number of Rows × Average Row Size (in bytes)
```

Row size depends entirely on schema—the number and types of columns.

---

## Example Estimation Scenarios

### Case 1: Narrow Schema (Few Columns)

| Column | Type | Size (bytes) |
|--------|------|--------------|
| ID | INT | 4 |
| Date | DATE | 4 |
| Value | FLOAT | 8 |
| Code | VARCHAR(20) | ~20 (avg 20 chars × 1 byte) |

**Total per row:** 36 bytes

**For 10 billion rows:** 10,000,000,000 × 36 bytes ≈ **360 GB**

**For 20 billion rows:** ≈ **720 GB**

---

### Case 2: Wide Schema (More Columns, Larger Strings)

| Column | Type | Size (bytes) |
|--------|------|--------------|
| 2 × INT | INT | 8 |
| 2 × FLOAT | FLOAT | 16 |
| 3 × VARCHAR(100) | VARCHAR | 150 (avg 50 chars each) |
| 1 × BOOLEAN | BOOLEAN | 1 |

**Total per row:** 175 bytes

**For 10 billion rows:** 10,000,000,000 × 175 bytes ≈ **1.75 TB**

**For 20 billion rows:** ≈ **3.5 TB**

---

## Compression Impact (Columnar Formats: Parquet, ORC)

Columnar formats compress significantly, especially with:
- Repeated values
- Nulls
- Low-cardinality fields

**Typical compression ratio:** 3x to 10x

| Row Size | Raw Size (10B rows) | Compressed (3-10x) |
|----------|---------------------|-------------------|
| 36 bytes | ~360 GB | ~36–120 GB |
| 175 bytes | ~1.75 TB | ~175–580 GB |

**For 20 billion rows (doubled):**

| Row Size | Raw Size (20B rows) | Compressed (3-10x) |
|----------|---------------------|-------------------|
| 36 bytes | ~720 GB | ~72–240 GB |
| 175 bytes | ~3.5 TB | ~350 MB–1.16 TB |

---

## Cluster Planning Considerations

### Storage
- Plan for **raw size × 2–3x** for replication, temp space, compaction
- For 20B rows wide schema: ~3.5 TB raw → allocate **10–15 TB** cluster storage

### Memory (Spark Processing)
- Shuffle spill can expand data 1.5x–2x (see [[082-why-shuffle-write-increases-data-size-1-5x-to-2x-happens-during-shuffle]])
- For 20B rows wide schema: 3.5 TB × 2x shuffle factor = **7 TB shuffle space**

### Compute
- Partition count: Target 128–256 MB per partition
- 3.5 TB / 256 MB ≈ **14,000 partitions**
- Executors: Match partition count to cores (e.g., 100 executors × 4 cores = 400 tasks parallel)

---

## Quick Reference Table: 20 Billion Rows

| Schema Profile | Row Size | Raw Size | Compressed (Parquet) | With Shuffle Buffer (2x) |
|----------------|----------|----------|---------------------|--------------------------|
| Narrow (4 cols) | 36 bytes | 720 GB | 72–240 GB | 1.4 TB |
| Medium (10 cols) | 80 bytes | 1.6 TB | 160–530 GB | 3.2 TB |
| Wide (15+ cols) | 175 bytes | 3.5 TB | 350 MB–1.16 TB | 7 TB |

---

## Key Takeaways

1. **Schema determines everything** — get actual column types and average widths
2. **Compression varies wildly** — measure on sample data, don't guess
3. **Plan for shuffle expansion** — 1.5x–2x raw size for intermediate operations
4. **Replication factor** — typically 3x in HDFS/S3, factor into storage budget
5. **Test with realistic data** — synthetic data often compresses differently than real data

---

## Formula for Your Schema

```python
def estimate_size(num_rows, columns):
    """
    columns: list of (type, avg_width) tuples
    type sizes: INT=4, BIGINT=8, FLOAT=4, DOUBLE=8, 
                DATE=4, TIMESTAMP=8, BOOLEAN=1,
                VARCHAR(n)=avg_width, CHAR(n)=n
    """
    row_size = sum(size for _, size in columns)
    raw_bytes = num_rows * row_size
    raw_gb = raw_bytes / (1024**3)
    compressed_gb = raw_gb / 5  # assume 5x typical Parquet compression
    with_shuffle = compressed_gb * 2  # shuffle buffer
    return {
        "raw_gb": round(raw_gb, 1),
        "compressed_gb": round(compressed_gb, 1),
        "recommended_storage_gb": round(with_shuffle * 3, 1)  # 3x replication
    }

# Example usage:
columns = [
    ("BIGINT", 8),      # id
    ("TIMESTAMP", 8),   # event_time
    ("INT", 4),         # user_id
    ("VARCHAR(50)", 30),# url
    ("VARCHAR(20)", 12),# country
    ("DOUBLE", 8),      # amount
    ("BOOLEAN", 1),     # is_converted
]
print(estimate_size(20_000_000_000, columns))
```

---

## Related Topics

- [[082-why-shuffle-write-increases-data-size-1-5x-to-2x-happens-during-shuffle]] — Shuffle expansion factor
- [[043-parquet-data-storage-optimization]] — Parquet optimization
- [[050-pyspark-cluster-resource-configuration]] — Cluster sizing