---
type: study-topic
area: Data Engineering
topic: "PySpark: Broadcast Variables vs Accumulators"
source_url: "https://chatgpt.com/share/6890286f-8df8-800b-a122-7bdc377cfe8c"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Broadcast Variables vs Accumulators

**Source:** https://chatgpt.com/share/6890286f-8df8-800b-a122-7bdc377cfe8c

---

## 1. Accumulator in PySpark

### What is it?
An Accumulator is a **write-only shared variable** used to perform counters or sums across workers. Only the driver can read its value; workers can only add to it (not read from it).

### Where it works
- Works with **RDDs** (not DataFrames directly)
- Can be used in `foreach`, `map`, or `flatMap` operations on RDDs

### Example (with RDD)

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("AccumulatorExample").getOrCreate()
sc = spark.sparkContext

# Accumulator to count blank lines
blankLines = sc.accumulator(0)

rdd = sc.parallelize(["line1", "", "line2", "", "line3"])

def count_blank(line):
    if line == "":
        blankLines.add(1)
    return line

rdd.foreach(count_blank)
print(f"Number of blank lines: {blankLines.value}")
```

---

## 2. Broadcast Variable in PySpark

### What is it?
A Broadcast variable is used to distribute a **read-only variable** efficiently to all worker nodes. Good for lookup tables or constants that need to be reused across tasks.

### Where it works
- Works in **both RDDs and DataFrames**
- Helps avoid sending large data with each task, reducing network overhead

### Example (with RDD)

```python
lookup_dict = {"a": 1, "b": 2}
broadcastVar = sc.broadcast(lookup_dict)

rdd = sc.parallelize(["a", "b", "a", "c"])

def map_func(x):
    return (x, broadcastVar.value.get(x, 0))

result = rdd.map(map_func).collect()
print(result)  # [('a', 1), ('b', 2), ('a', 1), ('c', 0)]
```

### Example (with DataFrame)

```python
from pyspark.sql.functions import udf
from pyspark.sql.types import IntegerType

lookup_dict = {"x": 100, "y": 200}
broadcastVar = sc.broadcast(lookup_dict)

df = spark.createDataFrame([("x",), ("y",), ("z",)], ["key"])

def lookup_func(key):
    return broadcastVar.value.get(key, 0)

lookup_udf = udf(lookup_func, IntegerType())

df_with_val = df.withColumn("value", lookup_udf(df["key"]))
df_with_val.show()
```

---

## Summary: When to Use What?

| Feature | Type | Readable in Workers? | Usable in RDD? | Usable in DataFrame? | Use Case Example |
|---------|------|---------------------|----------------|---------------------|------------------|
| Accumulator | Write-only shared variable | ❌ No | ✅ Yes | ❌ Not recommended | Counting errors, blank lines, etc. |
| Broadcast Var | Read-only shared variable | ✅ Yes | ✅ Yes | ✅ Yes | Lookup tables, configs, reference data |

---

## Key Differences

| Aspect | Accumulator | Broadcast Variable |
|--------|-------------|-------------------|
| **Direction** | Worker → Driver (write only) | Driver → Worker (read only) |
| **Data Flow** | Aggregation | Distribution |
| **Mutability** | Workers can add | Immutable after broadcast |
| **Use Case** | Counters, metrics, debugging | Lookup tables, config, reference data |
| **RDD Support** | ✅ | ✅ |
| **DataFrame Support** | ❌ (use aggregate functions instead) | ✅ (via UDF or broadcast join) |