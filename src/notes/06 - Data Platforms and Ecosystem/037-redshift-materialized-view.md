---
type: study-topic
area: Data Engineering
topic: "Redshift: Materialized View"
source_url: "https://chatgpt.com/share/672c1c64-ba88-8001-bfa8-7ef5b0bad6fe"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# Redshift: Materialized View

**Source:** https://chatgpt.com/share/672c1c64-ba88-8001-bfa8-7ef5b0bad6fe

---

## Overview

A **materialized view** is a stored result of a query on one or more base tables. Unlike a regular view (which executes the underlying query each time), a materialized view **physically stores precomputed results** on disk, enabling faster query performance for complex analytical workloads.

---

## 1. View vs. Materialized View

| Feature | Regular View | Materialized View |
|---------|--------------|-------------------|
| **Storage** | No physical storage (virtual) | Physically stored on disk |
| **Data Freshness** | Always up-to-date | Needs refresh (manual/scheduled/incremental) |
| **Performance** | Slower for complex queries | Faster — data precomputed |
| **Use Case** | Real-time querying | Repeated complex queries, reporting |

**Analogy:** A regular view is like running a query every time you look. A materialized view is like a **photo** of the data — static until you take a new photo (refresh).

---

## 2. When to Use Materialized Views

- Faster access to complex query results (large joins, heavy aggregations).
- Underlying data doesn't change frequently.
- Periodic refresh is acceptable (not real-time).
- Analytical/reporting workloads with repeated queries.

---

## 3. PostgreSQL Example

### Step 1: Create Base Table

```sql
CREATE TABLE sales (
    id SERIAL PRIMARY KEY,
    region VARCHAR(50),
    amount DECIMAL,
    sale_date DATE
);
```

### Step 2: Insert Sample Data

```sql
INSERT INTO sales (region, amount, sale_date) VALUES
('North', 1000, '2023-01-01'),
('South', 1200, '2023-01-02'),
('North', 500, '2023-01-03'),
('West', 700, '2023-01-04');
```

### Step 3: Create Materialized View

```sql
CREATE MATERIALIZED VIEW sales_summary AS
SELECT region, SUM(amount) AS total_sales
FROM sales
GROUP BY region;
```

### Step 4: Query the Materialized View

```sql
SELECT * FROM sales_summary;
```
Fast — `total_sales` already computed and stored.

### Step 5: Refresh the Materialized View

```sql
REFRESH MATERIALIZED VIEW sales_summary;
```
Recomputes from current `sales` data. Schedule for periodic updates.

---

## 4. PySpark Equivalent

Spark doesn't have native materialized views, but **caching** achieves similar in-memory effect.

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import col, sum

spark = SparkSession.builder.appName("MaterializedViewExample").getOrCreate()

data = [("North", 1000, "2023-01-01"),
        ("South", 1200, "2023-01-02"),
        ("North", 500, "2023-01-03"),
        ("West", 700, "2023-01-04")]

columns = ["region", "amount", "sale_date"]
sales_df = spark.createDataFrame(data, columns)

# Define "materialized view" using cache
sales_summary_df = sales_df.groupBy("region").agg(sum(col("amount")).alias("total_sales"))

# Cache the DataFrame (in-memory materialized view)
sales_summary_df.cache()
```

**Note:** Spark caching is in-memory, not on disk. For persistence, write to Parquet/Delta and read back.

---

## 5. Refresh Strategies (General)

| Strategy | Description | Use Case |
|----------|-------------|----------|
| **Manual Refresh** | Explicit `REFRESH` command | Controlled updates at specific intervals |
| **Scheduled Refresh** | Automated job (cron, Airflow, etc.) | Nightly/weekly batch updates |
| **Incremental Refresh** | Only changed data recalculated | Large views; compatible query patterns |

---

## 6. Materialized Views in Amazon Redshift

Redshift materialized views are specifically optimized for data warehouse workloads — precomputing complex queries on large tables for instant result retrieval.

### Key Characteristics

- **Data stored** like a regular table.
- **Becomes stale** as base tables change → requires refresh.
- **Optimized for** aggregations and joins (e.g., daily sales summaries, monthly averages).

### Refresh Methods in Redshift

#### a. Manual Refresh (Full Refresh)

```sql
REFRESH MATERIALIZED VIEW view_name;
```
- Recalculates entire view from scratch.
- Ideal for controlled intervals (nightly, weekly).
- Schedule during off-peak hours.

#### b. Automatic Refresh (Incremental)

Redshift **incrementally refreshes** compatible views — only updates changed portions.

**Conditions for Incremental Refresh:**
- View query uses only tables supporting incremental refresh (typically non-volatile/staging-loaded tables).
- Simple `SELECT` with straightforward filters and aggregations.
- No complex subqueries, volatile tables, or certain join types.

**Performance:** Incremental refresh is faster — less I/O and CPU vs. full recalculation.

### How Refreshing Works Internally

| Refresh Type | Mechanism |
|--------------|-----------|
| **Full Refresh** | Recalculates view from scratch (default if incremental not possible). |
| **Incremental Refresh** | Identifies data changes in base tables; applies only delta to materialized view. |

---

## 7. Performance Impact

| Aspect | Impact |
|--------|--------|
| **Query Performance** | Near-instant results for complex aggregations/joins. Same query run repeatedly → fetches precomputed results. |
| **Resource Savings** | Fewer compute resources vs. running original query each time. Incremental refresh further reduces I/O/CPU. |
| **Storage Overhead** | Consumes disk space (duplicate data). Consider for large datasets. |
| **Cost Efficiency** | Lower AWS costs by reducing expensive query runtime and computational load. |

---

## 8. Limitations & Best Practices

### Limitations

- **Not all queries support incremental refresh** — complex queries (volatile tables, subqueries, certain joins) require full refresh.
- **Read-only** — cannot `INSERT`/`UPDATE` directly.
- **Storage costs** — large views increase storage. Use only where performance gain outweighs cost.

### Best Practices

1. **Design for incremental refresh** — use compatible query patterns.
2. **Schedule refreshes off-peak** — avoid impacting other workloads.
3. **Monitor performance** — use `EXPLAIN` to analyze queries with/without materialized views.
4. **Limit view count** — too many create maintenance overhead and system impact.

---

## 9. Redshift Example Workflow

### Step 1: Base Table

```sql
CREATE TABLE sales (
    id BIGINT IDENTITY(1,1),
    amount DECIMAL(10,2),
    sale_date DATE,
    region VARCHAR(50)
);
```

### Step 2: Sample Data

```sql
INSERT INTO sales (amount, sale_date, region) VALUES
(1000.00, '2023-01-01', 'North'),
(1500.00, '2023-01-02', 'South'),
(1200.00, '2023-01-15', 'North'),
(1300.00, '2023-02-01', 'West');
```

### Step 3: Create Materialized View (Monthly Sales by Region)

```sql
CREATE MATERIALIZED VIEW monthly_sales_summary AS
SELECT
    DATE_TRUNC('month', sale_date) AS month,
    region,
    SUM(amount) AS total_sales
FROM
    sales
GROUP BY
    DATE_TRUNC('month', sale_date), region;
```

### Step 4: Query

```sql
SELECT * FROM monthly_sales_summary;
```

### Step 5: Refresh

```sql
REFRESH MATERIALIZED VIEW monthly_sales_summary;
```
Schedule via job for periodic updates.

---

## 10. Monitoring Materialized Views

Check status via system table:

```sql
SELECT
    schemaname,
    viewname,
    last_refresh_time,
    is_stale
FROM
    svv_redshift_materialized_views;
```

- `last_refresh_time`: When view was last updated.
- `is_stale`: `true` if base tables changed since last refresh.

---

## 11. Pros and Cons Summary

| Pros | Cons |
|------|------|
| Major performance boost for complex queries | Data staleness between refreshes |
| Simplifies query logic (pre-aggregated) | Storage overhead (duplicate data) |
| Reduces compute resource consumption | Maintenance cost (refresh scheduling) |
| Cost-efficient for repeated analytical workloads | Not all queries support incremental refresh |

---

## Summary

Redshift materialized views effectively improve performance by precomputing and storing complex query results. Understanding **full vs. incremental refresh** enables optimized refresh strategies with minimal overhead. Use judiciously — monitor performance, design for incremental compatibility, and schedule refreshes during low-activity periods.