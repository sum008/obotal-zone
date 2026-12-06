---
type: study-topic
area: Data Engineering
topic: "PySpark: Broadcast Internals"
source_url: "https://chatgpt.com/share/68e47bab-ae8c-800b-af50-43ea148e47fd"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Broadcast Internals

**Source:** https://chatgpt.com/share/68e47bab-ae8c-800b-af50-43ea148e47fd

---

## Does Data Come to Driver Before Broadcasting?

**Yes** — before broadcasting in PySpark/Spark, the dataset is collected to the driver (as a local object) and then broadcasted to all executors.

---

## Two Scenarios

### 1️⃣ Broadcasting a Python/Scala Variable (Non-DataFrame)

```python
lookup_dict = {"IN": "India", "US": "United States"}
broadcast_var = sc.broadcast(lookup_dict)
```

- The Python object exists in driver memory
- Spark serializes it (pickle in PySpark, Kryo/Java in Scala)
- Serialized bytes sent to each executor (BitTorrent-like protocol)
- Executors cache in JVM memory

### 2️⃣ Broadcasting a DataFrame/Dataset

```python
fact_df.join(F.broadcast(dim_df), "country_code")
```

Internally:
1. Spark triggers a `collect` of `dim_df` to the driver
2. Runs a job to materialize the DataFrame
3. Data serialized (as `Array[InternalRow]` in JVM)
4. Collected result broadcasted from driver to all executors
4. Each executor caches it in memory

---

## Internal Behavior in Spark SQL

```python
df1.join(F.broadcast(df2), "id").explain()
```

**Physical plan shows:**
```
*(2) BroadcastHashJoin [id], [id], Inner, BuildRight
:- *(2) ...
+- BroadcastExchange HashedRelationBroadcastMode(List(input[0, string, true]))
```

The `BroadcastExchangeExec` node has a `CollectLimitExec` child — confirms Spark collected `df2` at driver before broadcasting.

---

## Implications

| Concern | Impact |
|---------|--------|
| **Driver Memory** | Broadcasted dataset must fit in driver memory (collected there first) |
| **Executor Memory** | Every executor stores a copy |
| **Performance** | Great for small dimension tables; avoid for large data — OOMs the driver |

---

## BitTorrent-like Broadcast Mechanism

### Problem
100 executors × 10 MB broadcast = 1 GB from driver → driver network bottleneck

### Solution: Peer-to-Peer Distribution

#### Step 1: Serialization on Driver
- Serialized using Kryo (JVM) or Pickle (PySpark)
- Split into chunks (default 4 MB, configurable via `spark.broadcast.blockSize`)

#### Step 2: Storage on Driver
- Chunks stored in driver's BlockManager with IDs: `broadcast_<id>_piece0`, `broadcast_<id>_piece1`...
- Metadata registered with BlockManagerMaster

#### Step 3: Executors Fetch Chunks (Peer-to-Peer)
- Executors contact BlockManagerMaster for chunk locations
- Fetch from nearest peer executor that has them
- Only fetch from driver if not found on peers

#### Step 4: Caching on Executors
- Chunks stored in executor's BlockManager (memory, spill to disk if needed)
- Cached for lifetime of broadcast variable

#### Step 5: Cleanup
- When broadcast variable unpersisted/GC'd, chunks removed from all nodes

---

## Visual Flow

```
        ┌─────────────┐
        │   Driver    │
        │ (BlockMgr)  │
        └─────┬───────┘
              │
   ┌──────────┴──────────┐
   │                     │

Executor A          Executor B
(BlockMgr)          (BlockMgr)
   │                     │
   └──────┬──────────────┘
          │

   Executor C (fetches from peers)
```

- Only a few executors fetch directly from driver
- Rest fetch from nearby executors → minimizes driver load

---

## Key Configurations

| Config | Default | Meaning |
|--------|---------|---------|
| `spark.broadcast.compress` | true | Compress broadcast data using snappy/lz4 |
| `spark.broadcast.blockSize` | 4m | Chunk size for broadcast blocks |
| `spark.broadcast.factory` | TorrentBroadcastFactory | Uses BitTorrent-like distribution |
| `spark.broadcast.checksum` | true | Validate integrity of chunks |

---

## Internal Class Structure (JVM)

| Class | Role |
|-------|------|
| `TorrentBroadcastFactory` | Default factory using P2P mechanism |
| `TorrentBroadcast` | Actual broadcast implementation |
| `BlockManager` | Stores chunks on driver and executors |
| `BlockTransferService` | Manages data transfer between nodes |

```scala
val broadcastFactory = new TorrentBroadcastFactory(conf, isDriver)
broadcastFactory.newBroadcast(value, isLocal, id)
```

---

## Why This Design Works

| Feature | Benefit |
|---------|---------|
| Peer-to-peer chunk sharing | Reduces driver bottleneck |
| Compression | Reduces network I/O |
| Caching on executors | Reuse in multiple stages |
| BlockManager-based | Unified memory/disk management |

---

## Summary

| Step | Description |
|------|-------------|
| 1 | Data collected/serialized on driver |
| 2 | Split into 4 MB chunks, stored in driver's BlockManager |
| 3 | Executors fetch chunks from driver or peers |
| 4 | Executors cache broadcast data locally |
| 5 | Spark cleans up after variable is released |