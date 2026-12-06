---
type: study-topic
area: Data Engineering
topic: "PySpark: posexplode Function"
source_url: "https://chatgpt.com/share/68cd920a-3cac-800b-93ea-1964ab65e8cf"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: posexplode Function

**Source:** https://chatgpt.com/share/68cd920a-3cac-800b-93ea-1964ab65e8cf

---

## What is `posexplode`?

`posexplode` is a Spark SQL function that works on arrays (or maps). It explodes (flattens) an array into multiple rows just like `explode`, but the key difference:

> **`posexplode` also returns the position (index) of each element in the array.** Indexing starts from 0.

**Result schema:** `posexplode(array) → (pos, col)`
- `pos`: integer index of the element in the array
- `col`: value of the element

---

## Examples

### Example 1: Simple Array Column

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import posexplode

spark = SparkSession.builder.appName("posexplode-example").getOrCreate()

data = [
    (1, ["a", "b", "c"]),
    (2, ["x", "y"])
]

df = spark.createDataFrame(data, ["id", "letters"])

df.select("id", posexplode("letters")).show()
```

**Output:**
```
+---+---+---+
| id|pos|col|
+---+---+---+
|  1|  0|  a|
|  1|  1|  b|
|  1|  2|  c|
|  2|  0|  x|
|  2|  1|  y|
+---+---+---+
```

### Example 2: With Maps (Key-Value Pairs)

When used on a map, returns `(pos, key, value)`:

```python
data = [
    (1, {"k1": "v1", "k2": "v2"}),
    (2, {"a": "100", "b": "200"})
]

df = spark.createDataFrame(data, ["id", "properties"])

df.select("id", posexplode("properties")).show()
```

**Output:**
```
+---+---+---+---+
| id|pos|key|val|
+---+---+---+---+
|  1|  0| k1| v1|
|  1|  1| k2| v2|
|  2|  0|  a|100|
|  2|  1|  b|200|
+---+---+---+---+
```

### Example 3: Using in Spark SQL

```python
df.createOrReplaceTempView("mytable")

spark.sql("""
    SELECT id, pos, col
    FROM mytable
    LATERAL VIEW posexplode(letters) t AS pos, col
""").show()
```

---

## `explode` vs `posexplode`

| Function | Output |
|----------|--------|
| `explode(array)` | Only elements |
| `posexplode(array)` | Elements with position/index |

```python
from pyspark.sql import functions as F

# explode - no position
df.select("id", F.explode("letters")).show()

# posexplode - with position
df.select("id", F.posexplode("letters")).show()
```

**explode output:**
```
+---+---+
| id|col|
+---+---+
|  1|  a|
|  1|  b|
|  1|  c|
|  2|  x|
|  2|  y|
+---+---+
```

**posexplode output:**
```
+---+---+---+
| id|pos|col|
+---+---+---+
|  1|  0|  a|
|  1|  1|  b|
|  1|  2|  c|
|  2|  0|  x|
|  2|  1|  y|
+---+---+---+
```

> Use `posexplode` when you also care about the index (or order) of the element inside the array/map.

---

## Family of Explode Functions

### 1. `explode`
Flattens an array (or map) into multiple rows.
- Array: gives each element
- Map: gives key-value pairs
- **No position (index)**

### 2. `posexplode`
Same as `explode`, but also gives the position (index) of the element.
- Array: `(pos, value)`
- Map: `(pos, key, value)`

### 3. `explode_outer`
Same as `explode`, but keeps rows even if the array/map is null or empty.
- Normal `explode` would drop those rows

```python
data = [(1, ["a", "b"]), (2, None)]
df = spark.createDataFrame(data, ["id", "letters"])

df.select("id", F.explode_outer("letters")).show()
```

**Output:**
```
+---+----+
| id| col|
+---+----+
|  1|   a|
|  1|   b|
|  2|null|
+---+----+
```

### 4. `posexplode_outer`
Combination of `posexplode` and `explode_outer`.
- Returns `(pos, value)` but also keeps null/empty arrays

```python
df.select("id", F.posexplode_outer("letters")).show()
```

**Output:**
```
+---+----+----+
| id| pos| col|
+---+----+----+
|  1|   0|   a|
|  1|   1|   b|
|  2|null|null|
+---+----+----+
```

### 5. `inline`
Explodes an array of structs into multiple rows, turning each field in the struct into a separate column.

```python
data = [
    (1, [{"a": 10, "b": 20}, {"a": 30, "b": 40}])
]
df = spark.createDataFrame(data, ["id", "structs"])

df.select("id", F.inline("structs")).show()
```

**Output:**
```
+---+---+---+
| id|  a|  b|
+---+---+---+
|  1| 10| 20|
|  1| 30| 40|
+---+---+---+
```

---

## Summary Table

| Function | Input Type | Output | Keeps null/empty? |
|----------|------------|--------|-------------------|
| `explode` | array/map | values (or key, value) | ❌ No |
| `posexplode` | array/map | pos + values (or pos, key, value) | ❌ No |
| `explode_outer` | array/map | values | ✅ Yes |
| `posexplode_outer` | array/map | pos + values | ✅ Yes |
| `inline` | array<struct> | expands struct fields as columns | ❌ No |

---

## When to Use Which

| Scenario | Function |
|----------|----------|
| Just need values | `explode` |
| Need order/index | `posexplode` |
| Don't want to lose rows with null/empty arrays | `explode_outer` / `posexplode_outer` |
| Working with array of structs | `inline` |