---
type: study-topic
area: Data Engineering
topic: "PySpark: External Shuffle Service"
source_url: "https://chatgpt.com/share/685bdd3d-efac-800b-a537-7953b78f15b3"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: External Shuffle Service

**Source:** https://chatgpt.com/share/685bdd3d-efac-800b-a537-7953b78f15b3

---

## Why External Shuffle Service?

### Without ESS:
- Shuffle files are stored on the local disk of executors.
- If an executor is lost (due to preemption, dynamic scaling, or failure), the shuffle files are also lost.
- This leads to shuffle fetch failures, retries, or even job failure.

### With ESS:
- Shuffle files are registered and served by a long-running external daemon — the **External Shuffle Service** — instead of being tightly coupled with executor lifecycle.

---

## What Happens Internally When ESS is Enabled

### 1. External Shuffle Service Daemon Runs Separately
- It runs outside the Spark executor JVM, typically one per node.
- It's started using `sbin/start-shuffle-service.sh`.

### 2. Executor Registers with Shuffle Service
When an executor starts, it tells the local ESS:
> "Hey, I'm executor X, here's where I'll write my shuffle files."

### 3. Executor Writes Shuffle Files to Disk (As Usual)
- No change in how files are written: still on local disk.
- But now, the ESS knows where they are, and can serve them even after the executor exits.

### 4. Shuffle File Fetching
When downstream tasks need to fetch shuffle data:
- They contact the ESS on the node instead of contacting the executor.
- ESS reads the file from disk and returns the data.

### 5. Executor Dies? No Problem
Shuffle data is still available because:
- It's on disk.
- It's served by ESS.
- Avoids recomputing shuffle data or failing the stage.

---

## How Does This Help?

| Feature | Benefit |
|---------|---------|
| Executor decommissioning | Shuffle files remain available even if executor exits (important for dynamic allocation) |
| Fewer fetch failures | Since data is served by a daemon, it's more stable |
| Improved resilience | Prevents job failures due to node preemption or executor loss |
| Dynamic Resource Allocation | Executors can be safely removed after finishing their tasks, as shuffle data remains available |

---

## Configs Related

To enable ESS:

```bash
spark.shuffle.service.enabled=true
spark.dynamicAllocation.enabled=true
```

Also ensure:
- ESS is started on each worker node using `start-shuffle-service.sh`.
- Correct port configuration: `spark.shuffle.service.port`.

---

## Example Scenario

You have 100 executors generating shuffle data. Spark needs to reduce number of executors to 20 (due to idle time).

### With ESS:
- Executors are killed.
- Shuffle files are still served by ESS.
- No data loss or recomputation.

### Without ESS:
- Spark can't kill executors because it risks losing shuffle data.
- Memory pressure increases.
- Dynamic allocation becomes unsafe.

---

## Summary

The External Shuffle Service decouples shuffle file serving from executor lifecycle, enabling:
- **Safe dynamic allocation** (executors can come and go)
- **Resilience to executor loss** (no shuffle fetch failures)
- **Better resource utilization** (idle executors can be released)