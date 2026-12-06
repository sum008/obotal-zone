---
type: study-topic
area: Data Engineering
topic: "SQL: Range VS Row"
source_url: "https://chatgpt.com/share/672a43f0-76cc-8001-886d-b494d40a59f2"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/02-sql-and-databases
---

# SQL: Range VS Row

**Source:** https://chatgpt.com/share/672a43f0-76cc-8001-886d-b494d40a59f2

---

In SQL, the `ROWS BETWEEN` and `RANGE BETWEEN` are both used in WINDOW FUNCTIONS to specify a window frame, which defines the set of rows considered by the window function for each row in the result set. However, there are key differences in how they handle rows:

## 1. ROWS BETWEEN

**Definition:** `ROWS BETWEEN` defines a window frame based on the physical position of rows. It is based on the number of rows before or after the current row.

**Behavior:** It looks at rows strictly in terms of their physical order within the result set.

**Examples:**

- `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING`: This includes the previous row, the current row, and the next row.
- `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`: This includes all rows from the start of the partition up to the current row.

**Use case:** When you need a precise row-based window, such as summing up a certain number of rows before and after the current row.

## 2. RANGE BETWEEN

**Definition:** `RANGE BETWEEN` defines a window frame based on the logical values of the columns, typically using the ordering column. It is often dependent on a value range rather than a row count.

**Behavior:** It considers all rows that have the same value for the ordering column within the specified range.

**Examples:**

- `RANGE BETWEEN 10 PRECEDING AND 10 FOLLOWING`: This would include all rows where the value of the ordering column is within 10 units before or after the current row's value.
- `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`: This includes all rows with values less than or equal to the current row's value.

**Use case:** Useful when dealing with ranges of values, like considering all rows within a specific time interval or price range.

---

## Key Differences

| Aspect | ROWS BETWEEN | RANGE BETWEEN |
| --- | --- | --- |
| Based On | Physical row position | Logical values (ordering column) |
| Use Case | Row-based calculations | Value-based calculations |
| Handling Duplicates | Considers each row separately | Includes all rows with the same ordering value |
| Performance | Generally faster for row-based frames | May be slower for large datasets with many duplicates |

---

## Examples in Context

### ROWS BETWEEN Example

```sql
SELECT
  employee_id,
  salary,
  AVG(salary) OVER (ORDER BY employee_id
                    ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING) AS avg_salary
FROM employees;
```

This calculates the average salary for the current row, the previous row, and the next row based on employee_id.

### RANGE BETWEEN Example

```sql
SELECT
  order_date,
  sales,
  SUM(sales) OVER (ORDER BY order_date
                   RANGE BETWEEN INTERVAL '7' DAY PRECEDING AND CURRENT ROW) AS total_sales
FROM orders;
```

This calculates the total sales for the past 7 days leading up to the current row's order_date.

---

## Important Notes

- **ROWS** is more specific and predictable because it always counts physical rows.
- **RANGE** is more flexible for handling logical grouping but can lead to unexpected results if there are duplicates in the ordering column.

---

## Will Above Query Work in PostgreSQL?

Yes, the above queries will work in PostgreSQL with some slight adjustments, particularly for the RANGE example. PostgreSQL supports both `ROWS BETWEEN` and `RANGE BETWEEN`, but the syntax for specifying ranges with intervals can be a bit different.

### Adjusted Queries for PostgreSQL

#### ROWS BETWEEN Example

```sql
SELECT
  employee_id,
  salary,
  AVG(salary) OVER (
    ORDER BY employee_id
    ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
  ) AS avg_salary
FROM employees;
```

This query will work directly in PostgreSQL without changes. It calculates the average salary for the current row, the previous row, and the next row based on employee_id.

#### RANGE BETWEEN Example in PostgreSQL

```sql
SELECT
  order_date,
  sales,
  SUM(sales) OVER (
    ORDER BY order_date
    RANGE BETWEEN '7 days'::INTERVAL PRECEDING AND CURRENT ROW
  ) AS total_sales
FROM orders;
```

In PostgreSQL:

- The `RANGE BETWEEN` clause with an interval requires the interval to be explicitly cast using `INTERVAL`, like `'7 days'::INTERVAL`.
- If you use RANGE without specifying an INTERVAL, it will default to operating on the value of the ordering column directly.

### Additional Notes for PostgreSQL

- `RANGE BETWEEN` in PostgreSQL can be tricky when the ORDER BY column is not numeric or date-based because it requires a meaningful way to define the range.
- For date or timestamp ranges, use the INTERVAL syntax as shown above.
- If the ordering column has duplicate values, RANGE will group rows with the same ordering value together.