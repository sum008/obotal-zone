---
type: study-topic
area: Data Engineering
topic: "Pyspark: unionByName example"
source_url: "https://chatgpt.com/share/672e4289-f4a8-8001-a447-d97ab7906eb6"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: unionByName example

**Source:** https://chatgpt.com/share/672e4289-f4a8-8001-a447-d97ab7906eb6

---

In PySpark, `unionByName` is a DataFrame operation that combines two or more DataFrames by aligning columns with the same name, regardless of their order in each DataFrame. Unlike the standard `union`, which expects the columns in the same order, `unionByName` is more flexible as it only relies on matching column names, making it especially useful when dealing with DataFrames with many columns or different column order.

## Scenario

Imagine we have two datasets of employee records from two different departments, each with slightly different column orders and a few unique columns:

**Dataset 1 (Department A)**

```
+----+-------+-----+
| id | name  | age |
+----+-------+-----+
| 1  | Alice | 30  |
| 2  | Bob   | 25  |
+----+-------+-----+
```

**Dataset 2 (Department B)**

```
+-------+-----+----+--------+
| name  | age | id | salary |
+-------+-----+----+--------+
| Charlie | 35 | 3 | 5000  |
| David   | 40 | 4 | 6000  |
+-------+-----+----+--------+
```

In this example:
- Both datasets have `id`, `name`, and `age` columns.
- Only Dataset 2 has an additional `salary` column.

## Code Walkthrough for unionByName

Let's use `unionByName` to combine these datasets, aligning columns by name and handling the missing column (`salary`) in the first dataset.

```python
from pyspark.sql import SparkSession
from pyspark.sql.types import StructType, StructField, IntegerType, StringType

# Start Spark session
spark = SparkSession.builder.appName("UnionByNameExample").getOrCreate()

# Define schemas for each DataFrame
schemaA = StructType([
    StructField("id", IntegerType(), True),
    StructField("name", StringType(), True),
    StructField("age", IntegerType(), True)
])

schemaB = StructType([
    StructField("name", StringType(), True),
    StructField("age", IntegerType(), True),
    StructField("id", IntegerType(), True),
    StructField("salary", IntegerType(), True)
])

# Create DataFrames for each department
dataA = [(1, "Alice", 30), (2, "Bob", 25)]
dataB = [("Charlie", 35, 3, 5000), ("David", 40, 4, 6000)]

dfA = spark.createDataFrame(dataA, schemaA)
dfB = spark.createDataFrame(dataB, schemaB)

# Show the DataFrames
print("Department A DataFrame:")
dfA.show()
print("Department B DataFrame:")
dfB.show()

# Union the DataFrames by column name, allowing missing columns to be null
union_df = dfA.unionByName(dfB, allowMissingColumns=True)

# Show the result
print("Unioned DataFrame with unionByName:")
union_df.show()
```

### Explanation of Code

**Schema Definition:**
We define the schema for each DataFrame using `StructType`. This step helps create DataFrames with a specific order of columns for our example.

**Data Creation:**
We create data for `dfA` (Department A) and `dfB` (Department B).
- `dfA` has columns `id`, `name`, and `age`.
- `dfB` has `name`, `age`, `id`, and `salary`.

**Creating DataFrames:**
We use `createDataFrame()` to convert our data lists into DataFrames based on the defined schemas.

**Union Operation with unionByName:**
`dfA.unionByName(dfB, allowMissingColumns=True)` performs the union, matching columns by name and filling any missing columns with `null`. Here:
- Columns `id`, `name`, and `age` align by their names.
- The `salary` column is present in `dfB` but not in `dfA`, so it will appear as `null` for rows originating from `dfA`.

### Resulting Unioned DataFrame

```
+----+---------+-----+------+
| id | name    | age | salary |
+----+---------+-----+--------+
| 1  | Alice   | 30  | null   |
| 2  | Bob     | 25  | null   |
| 3  | Charlie | 35  | 5000   |
| 4  | David   | 40  | 6000   |
+----+---------+-----+--------+
```

In this output:
- Rows from `dfA` have `null` in the `salary` column, as they didn't originally include it.
- Rows from `dfB` show values for all columns, as they have all fields in the schema.

## Key Points of unionByName

| Feature | Description |
|---------|-------------|
| **Column Matching** | Matches columns based on names, ignoring the column order. |
| **Handling Missing Columns** | `allowMissingColumns=True` allows for columns in one DataFrame but missing in the other to be filled with `null`. |
| **Use Case** | Especially useful in real-world situations where DataFrames may not always have consistent column order or some columns might be added over time in some datasets but not in others. |