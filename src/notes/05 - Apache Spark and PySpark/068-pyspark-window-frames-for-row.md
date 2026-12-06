---
type: study-topic
area: Data Engineering
topic: "PySpark: Window Frames for Row"
source_url: "https://chatgpt.com/share/68806d42-e7a0-800b-8f37-de3f688b53a0"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Window Frames for Row

**Source:** https://chatgpt.com/share/68806d42-e7a0-800b-8f37-de3f688b53a0

---

## Custom Window Frames with `rowsBetween()`

In PySpark, you can use the `Window` function along with `.rowsBetween()` to define custom window frames.

```python
from pyspark.sql import SparkSession
from pyspark.sql.window import Window
from pyspark.sql.functions import col, sum

spark = SparkSession.builder.getOrCreate()

# Sample data
data = [
    (1, "2024-01-01", 100),
    (2, "2024-01-02", 200),
    (3, "2024-01-03", 300),
    (4, "2024-01-04", 400),
    (5, "2024-01-05", 500)
]

df = spark.createDataFrame(data, ["id", "date", "value"])

# Order by id for simplicity
base_window = Window.orderBy("id")

# 1. Rows between UNBOUNDED PRECEDING and 1 PRECEDING
window_1 = base_window.rowsBetween(Window.unboundedPreceding, -1)

# 2. Rows between 8 PRECEDING and 1 PRECEDING
window_2 = base_window.rowsBetween(-8, -1)

# 3. Rows between 3 PRECEDING and 4 FOLLOWING
window_3 = base_window.rowsBetween(-3, 4)

# Apply a window function on each
df_result = df.select(
    "*",
    sum("value").over(window_1).alias("sum_unbounded_to_1_preceding"),
    sum("value").over(window_2).alias("sum_8_to_1_preceding"),
    sum("value").over(window_3).alias("sum_3_preceding_to_4_following")
)

df_result.show()
```

---

## `rowsBetween(start, end)` Explanation

The `start` and `end` parameters define relative row positions:

| Value | Meaning |
|-------|---------|
| `Window.unboundedPreceding` | From the first row in the partition |
| `Window.unboundedFollowing` | Till the last row in the partition |
| Negative values (e.g., `-3`) | Preceding rows (3 rows before current) |
| Positive values (e.g., `+4`) | Following rows (4 rows after current) |
| `0` | The current row |

---

## Common Window Frame Patterns

| Pattern | Code | Use Case |
|---------|------|----------|
| All preceding rows | `rowsBetween(Window.unboundedPreceding, -1)` | Cumulative sum excluding current row |
| Fixed preceding window | `rowsBetween(-N, -1)` | Rolling N-period lagging aggregate |
| Fixed following window | `rowsBetween(1, N)` | Look-ahead calculations |
| Symmetric window | `rowsBetween(-N, N)` | Moving average centered on current row |
| Current row only | `rowsBetween(0, 0)` | Row-specific calculation |
| Unbounded both sides | `rowsBetween(Window.unboundedPreceding, Window.unboundedFollowing)` | Total partition aggregate |

---

## Partitioned Windows

For window frames within groups, add `partitionBy()`:

```python
# Partition by category, order by date
window = Window.partitionBy("category").orderBy("date")

# 3 preceding to 3 following within each category
window_frame = window.rowsBetween(-3, 3)

df.withColumn("moving_avg", avg("value").over(window_frame))
```

---

## `rangeBetween` vs `rowsBetween`

- **`rowsBetween`**: Based on **row count** (physical position)
- **`rangeBetween`**: Based on **value range** of the ORDER BY column

```python
# rangeBetween uses the ORDER BY column values
# e.g., if ORDER BY date, rangeBetween(-7, 0) means "last 7 days including today"
window_range = Window.orderBy("date").rangeBetween(-7, 0)
```

Use `rangeBetween` for time-based windows, `rowsBetween` for row-count-based windows.

---

## Summary

- `rowsBetween()` gives full flexibility for rolling windows, lagging aggregates, or custom range-based analysis
- Negative = preceding, Positive = following, 0 = current row
- Combine with `partitionBy()` for group-specific windows
- Use `rangeBetween()` for value-based (e.g., date) windows