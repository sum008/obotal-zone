---
type: study-topic
area: Data Engineering
topic: "Redshift: Dist Key & Sort Key"
source_url: "https://chatgpt.com/share/672c1c3e-0cd0-8001-94ad-f4245de62040"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# Redshift: Dist Key & Sort Key

**Source:** https://chatgpt.com/share/672c1c3e-0cd0-8001-94ad-f4245de62040

---

## Overview

Amazon Redshift is a data warehouse optimized for handling vast amounts of data across multiple nodes in a cluster. For efficient data storage and retrieval, Redshift uses **distribution keys (DIST keys)** and **sort keys** to distribute, organize, and quickly access data within tables.

---

## 1. Redshift Cluster Architecture

A Redshift cluster consists of:

| Component | Role |
|-----------|------|
| **Leader Node** | "Brain" — receives queries, parses them, determines execution plan, coordinates all nodes. |
| **Compute Nodes** | "Muscles" — handle data processing and storage. Data distributed across nodes; each node has multiple **slices** (smaller units for parallel storage/processing). |

Efficient data distribution and retrieval relies on distribution keys and sort keys.

---

## 2. Distribution Key (DIST Key)

Determines how data spreads across compute nodes and slices. Redshift uses a **shared-nothing architecture** — each node operates independently with minimal data sharing.

### Types of Distribution Keys

| Type | Description | Best For |
|------|-------------|----------|
| **KEY** | Distributes rows based on hash of a specific column. Rows with same value land on same node/slice. | Frequent joins on a particular column (e.g., `customer_id` between orders and customers). |
| **EVEN** | Distributes rows evenly across all slices regardless of value. | No clear join key; independent row processing (e.g., logging/event data). |
| **ALL** | Copies entire table to every node. | Small reference tables frequently joined with large tables (e.g., country codes). |

### Internal Working

1. Redshift hashes the distribution key column values.
2. Hash determines which slice (across nodes) each row goes to.
3. Reduces inter-node data transfer during joins → better performance.

---

## 3. Sort Key

Manages data organization **within each slice**. Defines physical storage order, greatly affecting query efficiency.

### Types of Sort Keys

| Type | Description | Best For |
|------|-------------|----------|
| **Compound Sort Key** | Sorts by list of columns in priority order. First column sorted first, then second, etc. | Queries filtering primarily by leading column (e.g., `date` then `product_id`). |
| **Interleaved Sort Key** | Gives equal weight to all specified columns. | Queries filtering on different columns in varying combinations (e.g., `product_id`, `region_id`, `date`). |

---

## 4. Zone Maps and Z-Ordering

### Zone Maps

Zone maps act as an efficient directory system to minimize data scanning.

- Data stored in **blocks** (typically 1 MB each).
- For each column in each block, Redshift stores **min and max values**.
- During queries, Redshift checks zone maps to skip irrelevant blocks.

**Example:** Table sorted by `date`. Query for 2023 → Redshift checks zone maps, reads only blocks containing 2023 dates, skips others.

### Compound Sort Keys + Zone Maps

Compound sort keys work best with zone maps because data is physically ordered by the primary key, allowing Redshift to skip large table sections when filtering by the primary column.

### Z-Ordering (for Interleaved Sort Keys)

Z-ordering interleaves multi-dimensional data (multiple sort key columns) so related values are spatially closer in storage.

- "Mixes" values from multiple columns in a zigzag pattern.
- Keeps related data nearby across dimensions.
- Enables efficient filtering on **any combination** of interleaved columns.

---

## 5. Practical Example: Sales Table

**Table:** `sales` with columns `date`, `region_id`, `product_id`, `customer_id`

### Using Compound Sort Key

Most queries filter by `date`, sometimes by `region_id`.

```sql
-- Primary sort column: date
-- Secondary: region_id
```

→ Queries filtering by `date` are extremely fast via zone maps.

### Using Interleaved Sort Key

Queries filter by any combination of `date`, `region_id`, `product_id`.

```sql
-- Equal priority: date, region_id, product_id
```

→ All columns optimized for filtering. Slightly slower writes, but faster multi-dimensional queries.

---

## Deep Dive: Internal Workings

### 1. Zone Maps — Technical Details

**How They Work:**
- Each 1 MB block has a zone map per column.
- Zone map stores: `min_value`, `max_value` for that column in that block.
- Query filter → Redshift checks min-max ranges → skips non-overlapping blocks.

**Example:**
```
Block 1: date range = 2023-01-01 to 2023-01-15
Block 2: date range = 2023-01-16 to 2023-01-31
Query: WHERE date = '2023-01-10'
→ Only Block 1 scanned
```

---

### 2. Hashing for Distribution Keys

**Why Hashing?**
- Ensures consistent assignment: same key value → same hash → same slice.
- Critical for join performance: collocates matching rows on same slice.

**Process:**
1. Choose distribution key (e.g., `customer_id`).
2. Redshift hashes each `customer_id` value → numeric hash.
3. Hash value determines slice assignment.
4. Rows with same `customer_id` always hash to same slice.

**Join Optimization:**
```
orders (distkey=customer_id) JOIN customers (distkey=customer_id)
→ Matching rows already on same slice → no shuffle needed → faster join
```

---

### 3. Distribution Methods — Trade-offs

| Method | Pros | Cons |
|--------|------|------|
| **KEY** | Optimizes joins on key column | Data skew if some values far more common |
| **EVEN** | Balances load across slices | Not optimized for joins |
| **ALL** | Fast joins on small tables; local copy on each node | Increases storage; slows updates |

---

### 4. Interleaved Sorting + Zone Maps + Z-Ordering — Deep Dive

#### Interleaved Sorting

Gives equal priority to multiple columns for multi-dimensional filtering.

**Why Use:** Queries filter on multiple columns in varying combinations — no single primary filter column.

#### Z-Ordering

Internal layout pattern where multi-column values are "woven" together:
- Data organized in blocks balancing access across dimensions.
- Related values across columns sit close in storage.
- Enables zone maps to be effective for **any** interleaved column.

#### Zone Maps with Interleaved Keys

Each block has zone maps for **all** interleaved columns (min/max per column).

**Example:**
```sql
-- Table: orders with interleaved sort key (date, product_id, region_id)
-- Query: WHERE product_id = 123 AND region_id = 5
-- Redshift checks zone maps for product_id AND region_id
-- Skips blocks where either column's range doesn't match
```

#### Compound vs. Interleaved with Zone Maps

| Aspect | Compound Sort Key | Interleaved Sort Key |
|--------|-------------------|---------------------|
| **Priority** | First column prioritized | Equal priority for all columns |
| **Zone Map Effectiveness** | Best for leading column | Good for any column in key |
| **Best For** | Sequential filtering (date → region) | Multi-dimensional filtering (any combo) |

#### Detailed Example: E-Commerce Orders

**Table:** `orders` with columns `date`, `product_id`, `region_id`

**Interleaved Sort Key:** `(date, product_id, region_id)`

**Data Organization (Z-Ordering):**
- Values mixed so data spatially arranged across dimensions.

**Zone Maps per Block:**
- Each block has min/max for `date`, `product_id`, `region_id`.

**Query 1:** `WHERE date = '2023-05-01'`
→ Scans only blocks with matching date range.

**Query 2:** `WHERE region_id = 3`
→ Scans only blocks with region_id range including 3.

**Query 3:** `WHERE date = '2023-05-01' AND product_id = 789`
→ Z-ordering keeps related date+product values close → fewer blocks scanned.

#### Pros and Cons

| Pros | Cons |
|------|------|
| Flexible filtering on any sort key column | Higher maintenance cost (Z-order restructuring on inserts/updates) |
| Zone maps highly effective with interleaved sorting | More complex block management |
| Efficient multi-dimensional queries | Requires periodic `VACUUM` for optimal performance |

---

## Summary

| Concept | Purpose | Key Mechanism |
|---------|---------|---------------|
| **Distribution Key** | Spread data across nodes | Hashing → collocates join keys |
| **Sort Key** | Order data within slices | Compound (priority) or Interleaved (equal) |
| **Zone Maps** | Skip irrelevant blocks | Min/max per column per block |
| **Z-Ordering** | Interleave multi-column data | Zigzag spatial layout for interleaved keys |

**Choosing the Right Strategy:**
- **KEY + Compound Sort:** Frequent joins on one column, sequential filtering.
- **EVEN + Compound/Interleaved:** No join key, balanced workload.
- **ALL + Compound:** Small reference tables.
- **KEY + Interleaved:** Complex multi-dimensional queries on joined tables.

Understanding these mechanisms enables effective large-scale data management and dramatically faster Redshift queries.