---
type: study-topic
area: Data Engineering
topic: "PySpark: Broadcast & Outer Join Working"
source_url: "https://chatgpt.com/share/686ce619-8760-800b-b2e0-f3e869a4ee00"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Broadcast & Outer Join Working

**Source:** https://chatgpt.com/share/686ce619-8760-800b-b2e0-f3e869a4ee00

---

## Issue: Broadcast Join Not Working for Left Outer Join

### Problem

When performing a broadcast join with a left outer join, Spark may not use the broadcast join even when `broadcast(df2)` is explicitly called.

```python
df1.join(broadcast(df2), df1("id") === df2("id"), "left_outer")
```

Despite the broadcast hint, Spark falls back to a Sort-Merge Join, which is more expensive.

### Root Cause

This is a known Spark limitation: for outer joins, broadcast join is only applied if the broadcasted DataFrame is on the correct side of the join condition.

| Join Type | Side That Must Be Broadcasted |
|-----------|-------------------------------|
| inner | either |
| left_outer | right |
| right_outer | left |
| full_outer | broadcast not supported |

For a `left_outer` join, only the **right** side can be broadcasted. For a `right_outer` join, only the **left** side can be broadcasted.

---

## Solution: Swap Join Order

### Original (Doesn't Work)

```python
df1.join(broadcast(df2), df1("id") === df2("id"), "left_outer")
```

### Fixed Version (Works)

```python
df2.join(df1, df1("id") === df2("id"), "right_outer")
```

This works because:
- A left outer join of `df1` with `df2` is logically equivalent to a right outer join of `df2` with `df1`
- Now `df2` (the smaller DataFrame) is on the left side, and since the join type is `right_outer`, Spark allows the broadcast

---

## Why This Limitation Exists

### 1. Outer Join Semantics

A left outer join:
```python
df1 LEFT OUTER JOIN df2 ON df1.id = df2.id
```

Means:
- Keep **all rows from df1** (left side)
- Include matching rows from df2
- Fill df2 columns with null where no match exists

### 2. How Broadcast Hash Join Works

Broadcast Hash Join (BHJ):
1. One side (usually small table) is broadcast to all executors
2. Other side is streamed (scanned)
3. Matching is done in memory using a hash map

### 3. The Conflict

For correct results in outer joins, the side that needs null-padding (the side that should not be dropped) **must be the streamed side**, not the broadcasted one.

| Join Type | Side to Preserve (Streamed) | Broadcast Side |
|-----------|----------------------------|----------------|
| left_outer | left (df1) | right (df2) |
| right_outer | right (df2) | left (df1) |

**Reason:** The broadcast side is entirely loaded into memory and looked up. Unmatched rows on that side are not retained in the output. Only the streamed side can retain non-matching rows (and thus can be null-padded).

### 4. Why Spark Disallows Wrong-Side Broadcast

If Spark allowed broadcasting `df1` in a left outer join:
- Spark would scan `df2`, look up `df1`, and produce matches
- It wouldn't know about unmatched rows in `df1`, because it's not scanning it
- Result: data loss, incorrect output

---

## Verification

Always check the physical plan to confirm broadcast join is being used:

```python
df.explain(True)
```

Look for `BroadcastHashJoin` vs `SortMergeJoin` in the output.

---

## Summary

- **Inner joins**: Either side can be broadcasted
- **Left outer join**: Only right side can be broadcasted
- **Right outer join**: Only left side can be broadcasted
- **Full outer join**: Broadcast join not supported

If your broadcast hint isn't working with an outer join, swap the DataFrame order and change the join type accordingly.