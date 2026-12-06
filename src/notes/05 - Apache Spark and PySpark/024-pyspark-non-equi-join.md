---
type: study-topic
area: Data Engineering
topic: "Pyspark: Non-equi Join"
source_url: "https://chatgpt.com/share/68748495-d710-800b-81a8-7d44f430460f"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: Non-equi Join

**Source:** https://chatgpt.com/share/68748495-d710-800b-81a8-7d44f430460f

**Page title:** Non-equi join in PySpark

---

In the DataFrame join API you can give a Boolean expression instead of a list of equality columns:

```python
df1.join(df2, df1.ts >= df2.start_ts, "left")
```

Any join type that accepts a Boolean expression as `on` therefore supports a non-equi join ( `<`, `>`, `<=`, `>=`, `!=`, complex AND/OR logic, etc.).

Those join types are:

| PySpark keyword | Alias(es) | Notes |
| --- | --- | --- |
| "inner" | (default) | most common form |
| "left" | "left_outer" | supported |
| "right" | "right_outer" | supported |
| "full" | "outer", "full_outer" | supported |
| "left_semi" |  | keeps only left-side rows that match the condition |
| "left_anti" |  | keeps only left-side rows not matching the condition |

The API has no "right_semi"/"right_anti" keywords, so those cases do not arise.

### What happens under the hood?

Spark will still parse the condition and plan the join; however, only equality predicates can use the high-performance Shuffle Hash or Sort-Merge strategies.

When the condition has no equality part, Spark falls back to Broadcast-Nested-Loop Join (or, if broadcasting is impossible, a Cartesian product). That is why non-equi joins are often slower unless one side is small enough to broadcast.

### Where the other join keywords stand

- **"cross"** does not take a condition at all — it is always a Cartesian product, so the idea of non-equi vs equi does not apply.
- **"left_semi"** and **"left_anti"** accept any Boolean expression exactly like inner/left/right/full.

### Quick checklist

- ✅ Use any of the six join types listed above with a Boolean `on` expression.
- ⚠️ Expect Spark to choose a broadcast-nested-loop physical plan if the expression has no equality component.
- 🚫 `cross` joins ignore conditions and therefore are not "non-equi joins."

---

### Why Only Certain Join Types Support Non-Equi Joins

Let's carefully break down why only certain join types support non-equi joins in PySpark.

#### What is a non-equi join?

A non-equi join is a join where the condition is not just equality (`=`), but uses:

- Inequality operators like `<`, `>`, `<=`, `>=`, `!=`
- Complex expressions: `df1.a < df2.b + 10`
- Compound logic: `(df1.a > df2.a) & (df1.id == df2.id)`

**Example:**

```python
df1.join(df2, df1.timestamp >= df2.start_time, "inner")
```

This is non-equi because of `>=` rather than `==`.

#### Why do only some join types support non-equi joins?

The answer lies in:

1. How Spark internally plans joins (physical strategies)
2. Whether the join's semantic makes sense with arbitrary conditions

Let's go one by one:

#### Join Types That Support Non-Equi Join Conditions

##### 1. inner, left, right, full

These support any Boolean expression as the `on` clause.

**Why?** Because:
- Their output structure doesn't depend on specific column matches.
- Spark allows you to provide any filter between the two datasets.
- Internally, if Spark can't break it down to an equality, it uses:
  - Broadcast Nested Loop Join (BNLJ)
  - Or even Cartesian Product + Filter, if needed

**Example:**

```python
df1.join(df2, df1.age > df2.min_age, "left")
```

Works perfectly. But performance depends on the join strategy (BNLJ can be slow!).

##### 2. left_semi, left_anti

These join types do not return columns from the right DataFrame, but still support any `on` condition.

- `left_semi`: Keeps rows from `df1` where any match in `df2` exists.
- `left_anti`: Keeps rows from `df1` where no match in `df2` exists.

They only care about whether a condition is met, not about what matched columns are.

✅ They can work with any Boolean condition:

```python
df1.join(df2, df1.ts < df2.window_end, "left_semi")
```

#### Join Types That Do NOT Support Non-Equi Joins

##### 1. cross

A cross join is by definition a Cartesian product — all combinations of both sides:

```python
df1.crossJoin(df2)
```

❌ No condition allowed — Spark will error if you give one.
❌ Doesn't make sense to talk about "non-equi" here.

You must filter the result after the cross join.

#### Why Spark Can't Use Hash Joins or Sort-Merge for Non-Equi

Efficient join strategies like:

- Sort-Merge Join
- Shuffled Hash Join

require equality conditions on join keys, because:

- **Hashing:** needs fixed keys to hash and match
- **Sorting:** needs defined sorting boundaries to align rows

Non-equi joins do not have these — e.g., `df1.salary > df2.base_salary` — there's no deterministic 1-to-1 match, so Spark can't build indexes or partitions based on equality.

Hence, it uses:

- Broadcast Nested Loop Join (BNLJ) if one side is small
- Otherwise, it materializes all pairs (Cartesian join) and applies the filter — expensive!

### Summary Table

| Join Type | Supports non-equi? | Why? |
| --- | --- | --- |
| "inner" | ✅ Yes | Accepts any condition |
| "left" | ✅ Yes | Accepts any condition |
| "right" | ✅ Yes | Accepts any condition |
| "full" | ✅ Yes | Accepts any condition |
| "left_semi" | ✅ Yes | Just checks condition match |
| "left_anti" | ✅ Yes | Just checks no match |
| "cross" | ❌ No | Cannot accept condition |

### Takeaway

- Spark's join API is flexible: most join types support non-equi joins.
- The limiting factor is not the join type, but whether Spark can execute it efficiently.
- If using non-equi joins, make sure to:
  - Broadcast one side if it's small.
  - Avoid large Cartesian products.
  - Profile execution plan using `.explain()`.

---

### Deep Dive: Broadcast Nested Loop Join (BNLJ)

#### What is Broadcast Nested Loop Join (BNLJ)?

Broadcast Nested Loop Join is a join strategy used by Spark when:

- Join condition cannot be used in hash-based or sort-based joins
- Or no equi-condition is present
- And one side of the join (usually right side) is small enough to broadcast

#### High-Level Working

Imagine:

```python
df1.join(df2, df1.salary > df2.min_salary, "inner")
```

This is a non-equi join → no `df1.col == df2.col`

**Spark Strategy:**

If `df2` is small enough, Spark will:

1. Broadcast `df2` to all executors
2. On each partition of `df1`, Spark will:
   - Iterate over all rows in `df2`
   - For each row in `df1`, evaluate the join condition against every row in `df2`
   - Keep the matching rows

This is like:

```python
for row1 in df1_partition:
    for row2 in broadcast_df2:
        if row1.salary > row2.min_salary:
            emit(row1, row2)
```

✅ No shuffle ✅ Good when one side is tiny ⚠️ Bad when either side is large

#### Broadcast Basics

**What is Broadcasting?**

Broadcasting sends a small DataFrame (right side) to all executors' memory. That means every partition of the left DataFrame can join locally with it.

**How is it triggered?**

Automatically if:
- `spark.sql.autoBroadcastJoinThreshold` (default: 10MB) is not exceeded

Or explicitly:

```python
from pyspark.sql.functions import broadcast
df1.join(broadcast(df2), df1.col > df2.col)
```

#### Join Condition Allowed in BNLJ

BNLJ supports any condition:

- `>`, `<`, `>=`, `!=`
- Expressions like: `df1.ts < df2.ts + interval 5 minutes`
- Compound: `(df1.col1 != df2.col1) & (df1.date < df2.date)`

This is why BNLJ is the only option for arbitrary non-equi joins.

#### Execution Plan of BNLJ

Run:

```python
df1.join(broadcast(df2), df1.a > df2.b).explain(True)
```

You'll see something like:

```text
== Physical Plan ==

BroadcastNestedLoopJoin BuildRight, Inner, ((a#0 > b#1))
:- *(1) Scan df1
+- BroadcastExchange IdentityBroadcastMode
   +- *(2) Scan df2
```

- **BuildRight:** means Spark broadcasted the right side (df2)
- **IdentityBroadcastMode:** regular in-memory broadcast
- **BroadcastNestedLoopJoin:** confirms BNLJ is used

#### Performance Considerations

| Pros | Cons |
| --- | --- |
| No shuffle involved | O(N×M) complexity — slow for big data |
| Can join on any complex condition | Doesn't scale well |
| Works with non-equi joins | Can cause driver OOM if broadcasted data is large |

**Key tuning knobs:**

- `spark.sql.autoBroadcastJoinThreshold`: raise/lower this to control auto-broadcast
- `spark.sql.join.preferSortMergeJoin`: set to false to avoid SortMerge
- Use `.hint("broadcast")` or `broadcast()` to force it

#### When to Use BNLJ

| Use BNLJ if... | Avoid BNLJ if... |
| --- | --- |
| One side is small (a few MB) | Both sides are large |
| You have non-equi or complex conditions | You can rewrite as equi-join |
| You care about correctness over speed | You need performance at scale |

#### Real-World Example

**Scenario:**

You want to find customers who joined after a campaign started:

```python
customers.join(broadcast(campaigns), customers.join_date > campaigns.start_date)
```

This is a non-equi join:

- BNLJ is chosen because `>` can't be hashed or sorted
- Spark will broadcast `campaigns`
- Each customer will be compared against all campaign rows

⚠️ If `campaigns` has 100 rows and `customers` has 1M → OK
⚠️ If both are big — terrible performance

#### Tips for Working with BNLJ

- ✅ Use `.explain(True)` to confirm join type
- ✅ Profile execution time with `.queryExecution.executedPlan`
- ✅ Use `broadcast(df)` for predictability
- ✅ Always monitor memory usage when broadcasting
- ✅ Consider bucketing or rewrite to equi-join if performance is bad