---
type: study-topic
area: Data Engineering
topic: "PySpark: Rollup & Cube"
source_url: "https://chatgpt.com/share/67299594-e568-8001-ab48-6625acc8c51c"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Rollup & Cube

**Source:** https://chatgpt.com/share/67299594-e568-8001-ab48-6625acc8c51c

---

In PySpark, `ROLLUP` and `CUBE` are part of the `GROUP BY` clause and are used to generate subtotals and grand totals in a multi-dimensional aggregation context. These functions allow you to summarize your data across multiple dimensions, useful in reporting or business intelligence scenarios. Let's delve into each of these concepts in detail.

## 1. PySpark ROLLUP

The `ROLLUP` operator creates subtotals that roll up from the most granular level to a higher level of aggregation. It essentially creates a hierarchy where each level of the hierarchy is a subtotal of the one beneath it, ultimately leading to a grand total.

### Example

Consider a sales dataset with columns: `category`, `region`, and `total_sales`. If you want to calculate the sales grouped by category and region, but also want subtotals for each category and a grand total, you can use `ROLLUP`.

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import col

spark = SparkSession.builder.appName("Rollup Example").getOrCreate()

data = [
    ('Electronics', 'North', 100),
    ('Electronics', 'South', 150),
    ('Furniture', 'North', 200),
    ('Furniture', 'South', 250)
]

columns = ["category", "region", "total_sales"]

df = spark.createDataFrame(data, columns)

# Applying ROLLUP
df.rollup("category", "region").sum("total_sales").orderBy("category", "region").show()
```

**Result**

| category   | region | sum(total_sales) |
|------------|--------|------------------|
| Electronics| North  | 100              |
| Electronics| South  | 150              |
| Electronics| null   | 250              |
| Furniture  | North  | 200              |
| Furniture  | South  | 250              |
| Furniture  | null   | 450              |
| null       | null   | 700              |

**Explanation:**
- `ROLLUP` generates the regular grouping for (category, region) and then adds subtotals at the category level and a grand total for the entire dataset.
- The `null` values represent these subtotals and totals at higher levels of aggregation.

## 2. PySpark CUBE

The `CUBE` operator, unlike `ROLLUP`, generates subtotals for all possible combinations of the grouping columns. It gives you full cross-tabulated subtotals for every combination of the grouped dimensions.

### Example

Using the same dataset as above, you can apply the `CUBE` operation as follows:

```python
df.cube("category", "region").sum("total_sales").orderBy("category", "region").show()
```

**Result**

| category   | region | sum(total_sales) |
|------------|--------|------------------|
| Electronics| North  | 100              |
| Electronics| South  | 150              |
| Electronics| null   | 250              |
| Furniture  | North  | 200              |
| Furniture  | South  | 250              |
| Furniture  | null   | 450              |
| null       | North  | 300              |
| null       | South  | 400              |
| null       | null   | 700              |

**Explanation:**
- `CUBE` gives you every combination of subtotals: subtotals by category, by region, and the grand total.
- This can be more comprehensive than `ROLLUP`, but also potentially produces more rows, especially with many grouping columns.

### Comparison between ROLLUP and CUBE

| Feature | ROLLUP | CUBE |
|---------|--------|------|
| **Subtotal Generation** | Hierarchical, from detailed to grand total | All possible combinations |
| **Row Count** | Fewer groupings | More groupings |
| **Best For** | Hierarchical data structures | Full cross-tabulation, OLAP reports |

### Use Case Scenarios

- **ROLLUP**: Useful when you have a clear hierarchical structure in your data (e.g., year → quarter → month), where you want to roll up data from the most detailed level to higher aggregation levels.
- **CUBE**: More appropriate when you want to generate subtotals for all possible combinations of the dimensions, useful for detailed analysis or when constructing OLAP-style reports.

### Performance Consideration

`CUBE` generates more rows than `ROLLUP`, so it might lead to higher memory and computational costs, especially for large datasets or many grouping dimensions.

### Practical Applications

- **Reporting**: Both `ROLLUP` and `CUBE` are widely used in business reporting to summarize sales data, inventory levels, or financial information.
- **OLAP (Online Analytical Processing)**: These operations are integral in OLAP tools for data summarization and drill-down analysis.

By using these operators in PySpark, you can streamline complex reporting processes and quickly extract multi-level summaries from large datasets.

---

## Why Does ROLLUP Only Sum the Category Group?

In the `ROLLUP` operation, the aggregation behavior is based on the hierarchical structure of the grouping columns provided. When you use `ROLLUP`, it generates subtotals starting from the most granular level up to higher levels of aggregation, culminating in a grand total.

### How ROLLUP Works

When you apply `ROLLUP` on multiple columns, it produces a result set that includes:
1. All combinations of the specified columns at their most detailed level.
2. Subtotals for each of the specified columns at each level, rolling up to the next higher level.
3. A grand total that sums all the values across all specified dimensions.

### Example Breakdown

**Example Data**

| category   | region | total_sales |
|------------|--------|-------------|
| Electronics| North  | 100         |
| Electronics| South  | 150         |
| Furniture  | North  | 200         |
| Furniture  | South  | 250         |

**Applying ROLLUP**

```python
df.rollup("category", "region").sum("total_sales").show()
```

**Result Interpretation**

| category   | region | sum(total_sales) |
|------------|--------|------------------|
| Electronics| North  | 100              |
| Electronics| South  | 150              |
| Electronics| null   | 250              |
| Furniture  | North  | 200              |
| Furniture  | South  | 250              |
| Furniture  | null   | 450              |
| null       | null   | 700              |

**Explanation:**
- **Detailed Rows**: First two rows show sales for Electronics by region; next two for Furniture.
- **Subtotals for Category**: Rows with `Electronics`/`null` and `Furniture`/`null` represent subtotals for each category across all regions.
- **Grand Total**: Final row with `null` for both represents the grand total.

### Why Only Category is Summed Up

`ROLLUP`'s Hierarchical Nature: `ROLLUP` creates subtotals by moving up through the hierarchy of the grouping columns you specified. In this case, it first summarizes by region within each category, then summarizes totals for each category while ignoring the specific region.

The region column can have multiple values, and to summarize them, `ROLLUP` does not generate separate subtotal rows for region alone—instead, it uses `null` to represent aggregation across all regions under each category.

### Visualizing the Hierarchy

| Level | Columns | Description |
|-------|---------|-------------|
| Detailed | (category, region) | Individual sales figures |
| Subtotal | (category, null) | Total sales for each category |
| Grand Total | (null, null) | Total sales across all categories and regions |

In summary, the reason only the category group appears to be summed in the `ROLLUP` operation is due to the hierarchical aggregation it performs. `ROLLUP` aggregates first at the detailed level (both dimensions), then provides subtotals for the highest specified level (category), and finally rolls up to a grand total.

---

## Other Grouping Sets in PySpark

In addition to `ROLLUP` and `CUBE`, there is a third, more flexible grouping set called `GROUPING SETS`. This allows you to specify exactly which groupings (combinations of dimensions) you want, without generating the full set of subtotals that `ROLLUP` or `CUBE` would.

### 1. GROUPING SETS

`GROUPING SETS` is a powerful option when you need specific groupings that don't follow a strict hierarchy (like `ROLLUP`) or require all possible combinations (like `CUBE`). With `GROUPING SETS`, you can define custom combinations of grouping columns, and PySpark will only calculate the subtotals for the specified sets.

#### Example

Consider a dataset with columns `category`, `region`, and `year`, and you want to get subtotals by category, by region, and by (category, region) (but not for all possible combinations that `CUBE` would generate).

```python
df.groupBy("category", "region", "year").sum("total_sales") \
    .groupingSets([["category"], ["region"], ["category", "region"], []]) \
    .orderBy("category", "region", "year") \
    .show()
```

**Explanation:**
- The `groupingSets` parameter takes a list of lists, where each inner list represents a specific grouping combination.
- `["category"]` creates a subtotal for each category.
- `["region"]` gives a subtotal by region.
- `["category", "region"]` gives the detailed grouping.
- The empty list `[]` at the end represents the grand total.

**Example Output**

| category   | region | year | sum(total_sales) |
|------------|--------|------|------------------|
| Electronics| North  | null | 100              |
| Furniture  | South  | null | 250              |
| null       | North  | null | 300              |
| null       | South  | null | 400              |
| null       | null   | null | 700              |

### 2. Comparing GROUPING SETS, ROLLUP, and CUBE

| Grouping Function | Description | Best Use Case |
|-------------------|-------------|---------------|
| **ROLLUP** | Hierarchical grouping: subtotals for increasing levels up to grand total | Hierarchical data (e.g., sales by category, then by region) |
| **CUBE** | All possible combinations of grouping columns, full cross-tabulation | Detailed summary across all dimension combinations |
| **GROUPING SETS** | Custom grouping: specific combinations of columns to aggregate | Targeted, specific groupings without extra subtotals |

### Summary

- `ROLLUP` and `CUBE` are more automatic and provide standard subtotal options.
- `GROUPING SETS` allows for fine-grained control and customization, making it useful for tailored aggregations.
- These three options in PySpark provide great flexibility for grouping and summarizing data across different levels, making them very useful for data analysis and reporting.