---
type: study-topic
area: Data Engineering
topic: "Z-Order Curve (ZORDER BY) in Databricks"
source_url: "https://chatgpt.com/share/67a9f2d7-04e4-800b-8a5f-7b78229ae597"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# Z-Order Curve (ZORDER BY) in Databricks

**Source:** https://chatgpt.com/share/67a9f2d7-04e4-800b-8a5f-7b78229ae597

---

## Overview

The **Z-order curve** (also called Morton code) is a space-filling curve that maps multidimensional data to a single dimension while preserving **locality** — points close in multidimensional space get similar Z-values. This enables efficient data clustering for multi-column filtering.

In **Databricks Delta Lake**, the `OPTIMIZE ... ZORDER BY` command reorganizes data files so rows with similar values in specified columns are stored together, dramatically improving query performance via data skipping.

---

## 1. What Is a Z-Order Curve?

### Core Concept

- Maps multidimensional coordinates (e.g., x, y) to a **single Z-value** via **bit interleaving**.
- **Locality preservation**: Nearby points in multidimensional space → similar Z-values → stored close on disk.

### Bit Interleaving Example

For 2D coordinates (x=3, y=5):
```
x = 3  → binary: 011
y = 5  → binary: 101
Interleaved (MSB to LSB): 0 1 1 1 0 1 → binary 011101 = decimal 29
```

When data is sorted by Z-value, points close in 2D space are physically adjacent on disk.

---

## 2. Why Z-Ordering Helps Query Performance

### Problem: Single-Column Sorting
Traditional sort/partition on one column (e.g., `date`) works for queries filtering that column. But queries filtering on `region` or `product` scatter across many files.

### Solution: Z-Ordering on Multiple Columns
Map `(date, region, product)` → single Z-value → sort by Z-value.

**Benefits:**
| Benefit | Description |
|---------|-------------|
| **Fewer Files Scanned** | Only relevant files/blocks read. |
| **Better Data Skipping** | Min/max statistics per file become tighter, enabling effective pruning. |
| **Improved I/O Efficiency** | Related rows co-located → less disk I/O. |

---

## 3. Z-Ordering in Databricks Delta Lake

### Syntax

```sql
OPTIMIZE delta.`/mnt/delta/sales` ZORDER BY (date, region, product)
```

This rewrites data files so rows with similar `date`, `region`, `product` values are stored together.

### Example Query Benefit

```sql
SELECT * FROM sales
WHERE date = '2025-02-01' AND region = 'APAC' AND product = 'Widget'
```

After Z-ordering, Delta Engine's data skipping avoids reading irrelevant files → faster queries, lower I/O.

### Important Considerations

| Consideration | Guidance |
|---------------|----------|
| **Statistics Collection** | Z-order columns must be among first 32 columns (default) for stats collection, or adjust `dataSkippingNumIndexedCols`. |
| **Column Selection** | Limit to 2–3 most frequently filtered columns. Benefit drops with each additional column. |
| **Maintenance** | Run `OPTIMIZE ... ZORDER BY` periodically as new data degrades clustering. |

---

## 4. Redshift Interleaved Sorting Comparison

| Aspect | Databricks ZORDER BY | Redshift Interleaved Sort Keys |
|--------|---------------------|-------------------------------|
| **Mechanism** | Bit interleaving → single Z-value → file layout | Equal-weight multi-column sort (conceptually similar goal) |
| **Priority** | All columns equally weighted | All columns equally weighted |
| **Best For** | Lakehouse / Delta Lake | Redshift data warehouse |
| **Maintenance** | `OPTIMIZE` periodically | `VACUUM` more frequently (sensitive to skew/fragmentation) |

Both improve data skipping by clustering rows with similar multi-column values.

---

## 5. Concrete Example: 4×4 Grid (Before vs. After Z-Ordering)

### Data: Two Columns (x, y) — Values 0–3

**Natural Order (Row-by-Row Insertion):**

| Row | x | y |
|-----|---|---|
| 1 | 0 | 0 |
| 2 | 0 | 1 |
| 3 | 0 | 2 |
| 4 | 0 | 3 |
| 5 | 1 | 0 |
| 6 | 1 | 1 |
| ... | ... | ... |
| 16 | 3 | 3 |

**Z-Ordering: Compute Z-value by Interleaving Bits (2-bit each)**

| (x, y) | x (bin) | y (bin) | Interleaved Bits | Z-value |
|--------|---------|---------|------------------|---------|
| (0,0) | 00 | 00 | 0 0 0 0 | 0 |
| (0,1) | 00 | 01 | 0 0 0 1 | 1 |
| (1,0) | 01 | 00 | 0 0 1 0 | 2 |
| (1,1) | 01 | 01 | 0 0 1 1 | 3 |
| (0,2) | 00 | 10 | 0 1 0 0 | 4 |
| (0,3) | 00 | 11 | 0 1 0 1 | 5 |
| (1,2) | 01 | 10 | 0 1 1 0 | 6 |
| (1,3) | 01 | 11 | 0 1 1 1 | 7 |
| (2,0) | 10 | 00 | 1 0 0 0 | 8 |
| (2,1) | 10 | 01 | 1 0 0 1 | 9 |
| (3,0) | 11 | 00 | 1 0 1 0 | 10 |
| (2,2) | 10 | 10 | 1 1 0 0 | 12 |
| (2,3) | 10 | 11 | 1 1 0 1 | 13 |
| (3,1) | 11 | 01 | 1 0 1 1 | 11 |
| (3,2) | 11 | 10 | 1 1 1 0 | 14 |
| (3,3) | 11 | 11 | 1 1 1 1 | 15 |

**Physical Order After Z-Ordering (Sorted by Z-value):**
```
(0,0) → (0,1) → (1,0) → (1,1) → (0,2) → (0,3) → (1,2) → (1,3) → (2,0) → (2,1) → (3,0) → (3,1) → (2,2) → (2,3) → (3,2) → (3,3)
```

**Key Observation:** Points close in 2D space (e.g., the 2×2 square at origin: (0,0), (0,1), (1,0), (1,1)) now have **consecutive Z-values (0,1,2,3)** → stored in contiguous blocks.

---

## 6. Real-World Example: Events Table

### Table Schema
| Column | Type |
|--------|------|
| id | integer |
| date | date |
| region | string |
| inserted_timestamp | timestamp |

### Common Query Pattern
Filter on `id` AND `date`:
```sql
SELECT * FROM events
WHERE id BETWEEN 100 AND 200
  AND date = '2025-02-01'
```

### Z-Ordering Process

**Step 1: Map Columns to Numeric Values**
- `id`: use as-is.
- `date`: convert to days since reference (e.g., 2025-01-01 = 0).

**Sample Data:**

| Row | id | date | region | inserted_timestamp | date_offset |
|-----|----|------|--------|-------------------|-------------|
| A | 1 | 2025-01-01 | North | 2025-01-01 10:00 | 0 |
| B | 2 | 2025-01-02 | South | 2025-01-02 10:05 | 1 |
| C | 3 | 2025-01-01 | East | 2025-01-01 10:10 | 0 |
| D | 4 | 2025-01-03 | West | 2025-01-03 09:00 | 2 |
| E | 5 | 2025-01-02 | North | 2025-01-02 10:15 | 1 |

**Step 2: Compute Z-Values (4-bit binary example)**

| Row | id (bin) | date_offset (bin) | Interleaved Bits | Z-value |
|-----|----------|-------------------|------------------|---------|
| A | 0001 | 0000 | 00000010 | 2 |
| B | 0010 | 0001 | 00001001 | 9 |
| C | 0011 | 0000 | 00001010 | 10 |
| D | 0100 | 0010 | 00100100 | 36 |
| E | 0101 | 0001 | 00100011 | 35 |

**Step 3: Physical Reordering**

| Before (Insertion Order) | After (Z-Ordered) |
|--------------------------|-------------------|
| A, B, C, D, E | A (2), B (9), C (10), E (35), D (36) |

**Why E before D?** Row E (id=5, date=1) has Z=35; Row D (id=4, date=2) has Z=36. The **combined** (id, date) proximity matters, not individual column order.

**Result:** Rows with similar `id` AND `date` (A, B, C) are now contiguous.

---

## 7. Does Z-Ordering Store Z-Values?

**No.** The Z-value is computed **transiently** during `OPTIMIZE` to determine new physical row order.

- **Original columns only** stored in Parquet files (`id`, `date`, `region`, `inserted_timestamp`).
- **File-level metadata** (min/max per column) updated in Delta transaction log.
- At query time, engine uses metadata to skip files where ranges don't match filter predicates.

---

## 8. How Data Skipping Works with Z-Ordering

### Query Example
```sql
SELECT * FROM events
WHERE id BETWEEN 100 AND 200
  AND date = '2025-02-01'
```

### File-Level Pruning

1. Delta Lake stores **min/max statistics** per file for each column.
2. Engine checks: Does file's `id` range overlap [100,200]? Does `date` range include '2025-02-01'?
3. **No overlap** → skip file entirely.
4. **Overlap** → read file, apply row-level filter.

### Z-Ordering Effect

| Without Z-Ordering | With Z-Ordering |
|--------------------|-----------------|
| Files have wide `id` ranges (e.g., 1–1000) | Files have tight `id` ranges (e.g., 100–200) |
| Many files overlap query range → scanned | Few files overlap → skipped |
| High I/O | Low I/O |

**Important:** Even if a scanned file contains rows outside the filter range (e.g., `id` 90–210), row-level filtering discards them. Z-ordering **reduces files read**, not logical result.

---

## 9. Visual Summary: Before vs. After Z-Ordering

### Physical Layout

**Before (Insertion Order):**
```
[Row A] → [Row B] → [Row C] → [Row D] → [Row E]
  (1,0)    (2,1)     (3,0)     (4,2)     (5,1)
```

**After Z-Ordering (by id, date):**
```
[Row A] → [Row B] → [Row C] → [Row E] → [Row D]
  (1,0)    (2,1)     (3,0)     (5,1)     (4,2)
   Z=2      Z=9       Z=10      Z=35      Z=36
```

### 2D Spatial View
```
date_offset
  2    ● (D: id=4)
  1    ● (B: id=2)     ● (E: id=5)
  0    ● (A: id=1)     ● (C: id=3)
       ─────────────────────────
         1   2   3   4   5
                   id
```
Z-ordering co-locates spatially nearby points (e.g., A, B, C cluster) into contiguous disk blocks.

---

## 10. Best Practices

### Databricks Delta Lake
1. **Choose 2–3 most critical filter columns** for `ZORDER BY`.
2. **Run `OPTIMIZE` periodically** — clustering degrades with new inserts.
3. **Ensure statistics collected** on Z-order columns (check `dataSkippingNumIndexedCols`).
4. **Monitor query plans** — verify data skipping via `EXPLAIN`.

### Redshift
1. Use **interleaved sort keys** for multi-column filtering patterns.
2. **VACUUM frequently** — interleaved keys sensitive to skew/fragmentation.
3. Avoid interleaved keys for tables with dominant single-column filters (use compound sort key).

---

## 11. Summary

| Concept | Key Point |
|---------|-----------|
| **Z-Order Curve** | Space-filling curve via bit interleaving; preserves multidimensional locality. |
| **Databricks `ZORDER BY`** | `OPTIMIZE` command rewrites files by Z-value; no extra column stored. |
| **Data Skipping** | File-level min/max metadata enables pruning; Z-ordering tightens ranges. |
| **Redshift Equivalent** | Interleaved sort keys — equal weight to all sort key columns. |
| **Maintenance** | Periodic `OPTIMIZE` (Delta) / `VACUUM` (Redshift) to maintain clustering. |
| **Column Limit** | 2–3 columns max for effective locality; diminishing returns beyond. |

Z-ordering transforms multi-dimensional filtering performance by making "related data physically adjacent" — the core principle behind efficient analytical query execution in modern lakehouses and data warehouses.