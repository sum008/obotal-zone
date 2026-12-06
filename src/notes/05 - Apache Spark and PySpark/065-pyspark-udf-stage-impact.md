---
type: study-topic
area: Data Engineering
topic: "PySpark: UDF Stage Impact"
source_url: "https://chatgpt.com/share/6862c9ee-17f8-800b-96a2-93cac625c12c"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: UDF Stage Impact

**Source:** https://chatgpt.com/share/6862c9ee-17f8-800b-96a2-93cac625c12c

---

## 1. Is Python UDF a Wide or Narrow Operation?

By itself, using a Python UDF does not determine whether the operation is wide or narrow.

The type of transformation (e.g., `map`, `filter`, `groupBy`, `join`) decides whether it's wide or narrow, and not the usage of a UDF.

However:
- UDFs can appear in both wide and narrow transformations.

| Transformation | Narrow/Wide | Can have UDF? |
|----------------|-------------|---------------|
| `withColumn` | Narrow | Yes |
| `filter` | Narrow | Yes |
| `map` | Narrow | Yes |
| `groupBy` | Wide | Yes |
| `join` | Wide | Yes |

---

## 2. Does UDF Trigger a New Stage?

**Yes, if it's a Python UDF, a separate physical stage is created.**

This is due to the serialization boundary between the JVM (Spark core) and Python (where your UDF runs).

Spark uses Py4J to communicate between the JVM and Python. So calling a Python UDF requires data to be sent from JVM to Python, which breaks stage fusion (WholeStageCodegen) and forces a separate stage.

---

## 3. Internal Working of Python UDFs in Spark

### Without UDF (Native Expressions):
- Spark uses Catalyst optimizer and **WholeStageCodegen** to compile a physical plan into Java bytecode.
- This means very efficient, vectorized, pipelined execution happens inside the JVM.

### With Python UDF:
1. Spark plan execution reaches a node with Python UDF
2. JVM code serializes a batch of rows (usually 1000 rows) to Apache Arrow (or Pickle if Arrow not enabled)
3. Data is shipped to Python worker process
4. Python UDF is executed on that data
5. Output is serialized back to JVM using Arrow (or Pickle)
6. JVM resumes processing with the result

**Result:** This forces:
- No WholeStageCodegen
- Separate stage for UDF (due to boundary between JVM and Python)
- Performance penalty due to inter-process communication

---

## Summary

| Aspect | Python UDF |
|--------|------------|
| Wide or Narrow? | Depends on transformation |
| Separate Stage? | ✅ Yes (due to JVM ↔ Python boundary) |
| WholeStageCodegen? | ❌ Disabled for Python UDF |
| Performance Impact | ⚠️ High (use native expressions if possible) |
| Alternative | Use `pandas_udf` (vectorized) or Spark SQL functions |

---

## Bonus Tip: Use Pandas UDFs if Possible

`pandas_udf` uses Apache Arrow to vectorize operations, making it much faster than normal Python UDFs.

Still has stage boundary, but performance is much better than row-by-row UDFs.