---
type: study-topic
area: Data Engineering
topic: "Pyspark: Shuffle hash join VS Broadcast hash join"
source_url: "https://chatgpt.com/share/674a7b89-4e70-8001-9f03-16579eb2acd7"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Shuffle Hash Join VS Broadcast Hash Join

**Source:** https://chatgpt.com/share/674a7b89-4e70-8001-9f03-16579eb2acd7

---

Both Shuffle Hash Join and Broadcast Hash Join are techniques used in Apache Spark to efficiently join datasets, but they differ significantly in how they handle data distribution and performance optimization. Here's a detailed breakdown, explained with an intuitive analogy:

## 1. Broadcast Hash Join

**What it does:** Broadcast Hash Join works by copying (or "broadcasting") a small dataset to all worker nodes. Then, each worker locally builds a hash table from this small dataset and uses it to join with its partition of the larger dataset.

**Analogy:** Imagine you're organizing a massive event and need to match guests with their pre-assigned table numbers (large dataset). Instead of having every guest repeatedly look up their table assignments from a giant list stored in one location (central database), you give each staff member a pocket-sized guest-to-table assignment list (broadcast the small dataset) so they can match guests locally without delays.

**When to use:**
- One dataset is small enough to fit into memory on every worker node.
- Avoids shuffling large amounts of data across the cluster.

**Key characteristics:**
- Very fast because there's minimal shuffling.
- Only works when one of the datasets is small enough to be broadcast.
- The small dataset is replicated across all nodes, which can increase memory usage.

## 2. Shuffle Hash Join

**What it does:** Shuffle Hash Join distributes both datasets across the cluster so that matching keys from both datasets end up on the same worker node. Then, each worker builds a hash table for its partition of one dataset and joins it with the corresponding partition of the other dataset.

**Analogy:** Think of sorting all the guests at an event into smaller groups based on their last names (e.g., "A–E", "F–J", etc.), and sending these groups to separate tables. Each table (worker node) then uses its own local list of assignments to match the guests. Here, you "shuffle" the guests (data) to the appropriate tables so related data ends up together.

**When to use:**
- Neither dataset is small enough to broadcast.
- The join requires partitioning both datasets on the join key.

**Key characteristics:**
- Involves a shuffle phase, where data is moved across the cluster based on the join key. This can be slow for large datasets.
- Useful when both datasets are large and cannot be broadcast.
- Requires significant network and disk I/O during shuffling.

## Key Differences

| Feature | Broadcast Hash Join | Shuffle Hash Join |
| --- | --- | --- |
| Data Movement | Small dataset broadcast to all nodes. | Both datasets shuffled across nodes. |
| Performance | Faster due to no shuffling. | Slower due to expensive shuffle. |
| Dataset Size | Works only if one dataset is small. | Suitable for large datasets. |
| Memory Usage | Higher (broadcast dataset in memory). | Lower (data distributed across nodes). |

## Which One Is Better?

It depends on the size of the datasets:

- **Use Broadcast Hash Join** when one dataset is small (fits in memory).
- **Use Shuffle Hash Join** when both datasets are large and cannot be broadcast efficiently.