---
type: study-topic
area: Data Engineering
topic: "PySpark: Pivot Explanation"
source_url: "https://chatgpt.com/share/672998a3-8e04-8001-b620-dcd46f3300fe"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# PySpark: Pivot Explanation

**Source:** https://chatgpt.com/share/672998a3-8e04-8001-b620-dcd46f3300fe

---

In PySpark, a pivot operation is used to transform a DataFrame by rotating rows into columns, essentially converting data from a "long" format (where each row represents a unique combination of attributes) to a "wide" format (where each unique value in one column becomes its own column). Pivoting is useful when you need to aggregate data across multiple dimensions or categories and can be very handy in summarizing data.

## 1. What is Pivoting?

Imagine you have a DataFrame representing sales across different products, dates, and stores. Each row shows the product, date, store, and sales amount:

| Product | Date       | Store | Sales |
|---------|------------|-------|-------|
| A       | 2024-01-01 | NY    | 100   |
| B       | 2024-01-01 | NY    | 150   |
| A       | 2024-01-01 | SF    | 200   |
| B       | 2024-01-01 | SF    | 250   |
| A       | 2024-01-02 | NY    | 300   |
| B       | 2024-01-02 | NY    | 350   |

This is a "long" format because each row has unique combinations of Product, Date, and Store.

If you wanted to create a summary table that shows the sales of each product on each date (as columns), you would pivot on the Date column to transform each unique date into its own column.

## 2. Pivoting with PySpark

The pivot method in PySpark can be used in two steps:

1. Specify the column to pivot, which will become new columns (in our case, Date).
2. Specify the values to aggregate, usually using the groupBy method (e.g., by Product and Store).

Let's walk through a PySpark example of this:

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import sum

# Initialize Spark session
spark = SparkSession.builder.appName("PivotExample").getOrCreate()

# Sample data
data = [
    ("A", "2024-01-01", "NY", 100),
    ("B", "2024-01-01", "NY", 150),
    ("A", "2024-01-01", "SF", 200),
    ("B", "2024-01-01", "SF", 250),
    ("A", "2024-01-02", "NY", 300),
    ("B", "2024-01-02", "NY", 350),
]
columns = ["Product", "Date", "Store", "Sales"]

# Create DataFrame
df = spark.createDataFrame(data, columns)
```

### Original DataFrame

```
+--------+----------+-----+-----+
| Product|      Date|Store|Sales|
+--------+----------+-----+-----+
|       A|2024-01-01|   NY|  100|
|       B|2024-01-01|   NY|  150|
|       A|2024-01-01|   SF|  200|
|       B|2024-01-01|   SF|  250|
|       A|2024-01-02|   NY|  300|
|       B|2024-01-02|   NY|  350|
+--------+----------+-----+-----+
```

### Pivot Example: Summing Sales by Date

Let's say we want to summarize sales by each Product and Store, creating a new column for each unique Date. We'll use pivot on the Date column, and sum the Sales values.

```python
# Perform pivot
pivot_df = df.groupBy("Product", "Store").pivot("Date").agg(sum("Sales"))
pivot_df.show()
```

### Result of Pivot Operation

The output will look something like this:

```
+--------+-----+----------+----------+
| Product|Store|2024-01-01|2024-01-02|
+--------+-----+----------+----------+
|       A|   NY|       100|       300|
|       B|   NY|       150|       350|
|       A|   SF|       200|      null|
|       B|   SF|       250|      null|
+--------+-----+----------+----------+
```

### Explanation of Result

- **Product and Store columns** remain intact because we grouped by them.
- **Each unique Date value** (e.g., 2024-01-01, 2024-01-02) has become a new column.
- The values in these new columns are the **sum of Sales** for each combination of Product and Store on that date.
- If there's no data for a particular date combination, it shows **null**.

## Why Use Pivot in PySpark?

Pivoting is helpful for converting detailed transactional data into summarized reports, where each row contains a summary across multiple dimensions. For example, you could summarize daily, monthly, or yearly data across different categories or dimensions to get a quick overview.

## Additional Example: Pivot with Filtering

Suppose we only want to pivot for a subset of dates, say 2024-01-01 and 2024-01-02. PySpark's pivot allows for specifying this explicitly:

```python
# Perform pivot for selected dates
pivot_df = df.groupBy("Product", "Store").pivot("Date", ["2024-01-01", "2024-01-02"]).agg(sum("Sales"))
pivot_df.show()
```

In this case, only the specified dates will be pivoted, making it flexible for scenarios where you don't need to pivot on all values in a column.

## Summary

- **groupBy**: Choose the columns that will remain in rows.
- **pivot(column_name)**: Specify the column whose unique values will become new columns.
- **agg(function)**: Define the aggregation function to calculate the values in the new columns, often with sum, avg, count, etc.

---

## Joins in PySpark

Joins in PySpark allow us to combine data from multiple DataFrames based on common columns, similar to SQL joins. Joins are fundamental in data processing because they enable us to bring together data spread across different sources or tables.

### 1. Setting Up Sample Data

First, let's set up two sample DataFrames to illustrate various join types:

```python
from pyspark.sql import SparkSession

# Initialize Spark session
spark = SparkSession.builder.appName("JoinExample").getOrCreate()

# Sample data for DataFrame 1 (employees)
data1 = [
    (1, "John", "Sales"),
    (2, "Sara", "HR"),
    (3, "Mike", "IT"),
    (4, "Jen", "IT"),
]
columns1 = ["emp_id", "name", "dept"]

# Create DataFrame 1
df1 = spark.createDataFrame(data1, columns1)

# Sample data for DataFrame 2 (departments)
data2 = [
    ("Sales", "New York"),
    ("HR", "Chicago"),
    ("IT", "San Francisco"),
    ("Finance", "Boston"),
]
columns2 = ["dept", "location"]

# Create DataFrame 2
df2 = spark.createDataFrame(data2, columns2)
```

**DataFrame 1 (df1): Employee Data**

| emp_id | name | dept |
|--------|------|------|
| 1      | John | Sales |
| 2      | Sara | HR |
| 3      | Mike | IT |
| 4      | Jen  | IT |

**DataFrame 2 (df2): Department Data**

| dept   | location     |
|--------|--------------|
| Sales  | New York     |
| HR     | Chicago      |
| IT     | San Francisco|
| Finance| Boston       |

Now, let's go through various types of joins.

### 2. Inner Join

An inner join returns only the rows where there is a match in both DataFrames.

In our example, an inner join on the dept column will return only the rows where dept exists in both DataFrames (df1 and df2).

```python
inner_join_df = df1.join(df2, on="dept", how="inner")
inner_join_df.show()
```

**Result of Inner Join**

| emp_id | name | dept | location     |
|--------|------|------|--------------|
| 1      | John | Sales | New York     |
| 2      | Sara | HR    | Chicago      |
| 3      | Mike | IT    | San Francisco|
| 4      | Jen  | IT    | San Francisco|

**Explanation:**
- Only rows with matching dept values in both DataFrames are included.
- The Finance department in df2 is excluded because it has no matching employee in df1.

### 3. Left Join (Left Outer Join)

A left join includes all rows from the left DataFrame (df1) and matches them with rows from the right DataFrame (df2) where possible. If there's no match, null values are used for columns from df2.

```python
left_join_df = df1.join(df2, on="dept", how="left")
left_join_df.show()
```

**Result of Left Join**

| emp_id | name | dept | location     |
|--------|------|------|--------------|
| 1      | John | Sales | New York     |
| 2      | Sara | HR    | Chicago      |
| 3      | Mike | IT    | San Francisco|
| 4      | Jen  | IT    | San Francisco|

**Explanation:**
- All rows from df1 are included.
- The location column shows null for any department in df1 that has no match in df2.

### 4. Right Join (Right Outer Join)

A right join includes all rows from the right DataFrame (df2) and matches them with rows from the left DataFrame (df1) where possible. If there's no match, null values are used for columns from df1.

```python
right_join_df = df1.join(df2, on="dept", how="right")
right_join_df.show()
```

**Result of Right Join**

| emp_id | name | dept   | location     |
|--------|------|--------|--------------|
| 1      | John | Sales  | New York     |
| 2      | Sara | HR     | Chicago      |
| 3      | Mike | IT     | San Francisco|
| 4      | Jen  | IT     | San Francisco|
| null   | null | Finance| Boston       |

**Explanation:**
- All rows from df2 are included.
- Since no employee in df1 is in the Finance department, we see null for emp_id and name in that row.

### 5. Full Join (Full Outer Join)

A full join returns all rows when there's a match in either DataFrame. Non-matching rows from both DataFrames are included, with null values where there's no match.

```python
full_join_df = df1.join(df2, on="dept", how="full")
full_join_df.show()
```

**Result of Full Join**

| emp_id | name | dept   | location     |
|--------|------|--------|--------------|
| 1      | John | Sales  | New York     |
| 2      | Sara | HR     | Chicago      |
| 3      | Mike | IT     | San Francisco|
| 4      | Jen  | IT     | San Francisco|
| null   | null | Finance| Boston       |

**Explanation:**
- This includes all rows from both DataFrames.
- Rows that have no match in either DataFrame show null for the columns from the other DataFrame.

### 6. Cross Join (Cartesian Product)

A cross join returns the Cartesian product of the two DataFrames. This means every row in df1 is combined with every row in df2, which can lead to a very large number of rows.

⚠️ **Warning:** Cross joins can be very memory-intensive and should be used cautiously!

```python
cross_join_df = df1.crossJoin(df2)
cross_join_df.show()
```

**Result of Cross Join (Partial Example)**

| emp_id | name | dept   | dept   | location     |
|--------|------|--------|--------|--------------|
| 1      | John | Sales  | Sales  | New York     |
| 1      | John | Sales  | HR     | Chicago      |
| 1      | John | Sales  | IT     | San Francisco|
| 1      | John | Sales  | Finance| Boston       |
| 2      | Sara | HR     | Sales  | New York     |
| ...    | ...  | ...    | ...    | ...          |

**Explanation:**
- This returns all possible combinations of rows from df1 and df2.
- For example, John in Sales from df1 is matched with every row in df2.

### Summary of Joins

| Join Type | Description |
|-----------|-------------|
| Inner Join | Only matching rows from both DataFrames. |
| Left Join | All rows from the left DataFrame and matching rows from the right. |
| Right Join | All rows from the right DataFrame and matching rows from the left. |
| Full Join | All rows from both DataFrames, with null for non-matching parts. |
| Cross Join | Every possible combination of rows from both DataFrames (Cartesian product). |

---

## Join Example in Pivot

In some cases, you'll need to bring together data from multiple tables or DataFrames before you pivot. For instance, let's say you have two DataFrames:

- A DataFrame that lists transactions.
- A DataFrame that provides additional information about each product in the transactions.

We'll use a join to combine them based on a common column (like product_id) and then perform a pivot to create a summary.

### Setting Up the DataFrames

Here's an example setup with two DataFrames:

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import sum

# Initialize Spark session
spark = SparkSession.builder.appName("JoinWithPivotExample").getOrCreate()

# Sample data for transactions DataFrame
data_transactions = [
    (1, "2024-01-01", 100),
    (2, "2024-01-01", 200),
    (1, "2024-01-02", 150),
    (3, "2024-01-01", 300),
    (2, "2024-01-02", 100),
]
columns_transactions = ["product_id", "date", "amount"]

# Create transactions DataFrame
df_transactions = spark.createDataFrame(data_transactions, columns_transactions)

# Sample data for products DataFrame
data_products = [
    (1, "Product_A"),
    (2, "Product_B"),
    (3, "Product_C"),
]
columns_products = ["product_id", "product_name"]

# Create products DataFrame
df_products = spark.createDataFrame(data_products, columns_products)
```

**DataFrame 1 (df_transactions): Transaction Data**

| product_id | date       | amount |
|------------|------------|--------|
| 1          | 2024-01-01 | 100    |
| 2          | 2024-01-01 | 200    |
| 1          | 2024-01-02 | 150    |
| 3          | 2024-01-01 | 300    |
| 2          | 2024-01-02 | 100    |

**DataFrame 2 (df_products): Product Information**

| product_id | product_name |
|------------|--------------|
| 1          | Product_A    |
| 2          | Product_B    |
| 3          | Product_C    |

### Step 1: Join the DataFrames

To create a more meaningful summary, let's join these two DataFrames on the product_id column to add product_name to our transaction data.

```python
# Join on product_id to add product_name to each transaction
df_joined = df_transactions.join(df_products, on="product_id", how="inner")
df_joined.show()
```

**Result of Join**

| product_id | date       | amount | product_name |
|------------|------------|--------|--------------|
| 1          | 2024-01-01 | 100    | Product_A    |
| 2          | 2024-01-01 | 200    | Product_B    |
| 1          | 2024-01-02 | 150    | Product_A    |
| 3          | 2024-01-01 | 300    | Product_C    |
| 2          | 2024-01-02 | 100    | Product_B    |

### Step 2: Pivot the Data to Summarize Amounts by Date

Now, let's use a pivot to create a summary that shows the amount for each product_name by date. This will turn each unique date into its own column.

```python
# Pivot on 'date' to show total amount spent on each product by date
pivot_df = df_joined.groupBy("product_name").pivot("date").agg(sum("amount"))
pivot_df.show()
```

**Result of Pivot**

| product_name | 2024-01-01 | 2024-01-02 |
|--------------|------------|------------|
| Product_A    | 100        | 150        |
| Product_B    | 200        | 100        |
| Product_C    | 300        | null       |

### Explanation of the Steps

**Join Step:**
- We joined df_transactions with df_products on product_id, giving us the product_name associated with each transaction.
- This allows us to refer to products by their names instead of IDs, making the summary more readable.

**Pivot Step:**
- We grouped by product_name so that each product appears as a single row.
- We pivoted on date, creating a new column for each unique date value.
- We aggregated the amount column using sum, so each cell represents the total amount for that product on that date.

In the final pivoted table:
- We can see that Product_A had transactions totaling 100 on 2024-01-01 and 150 on 2024-01-02.
- Product_C only has a transaction on 2024-01-01, so the cell for 2024-01-02 shows null.

This example shows how joining and pivoting can be combined to create a comprehensive report with descriptive names and a summarized format.