---
type: study-topic
area: Data Engineering
topic: "SQL: Query Execution Order"
source_url: "https://chatgpt.com/share/67299890-5e14-8001-bfdb-49bdc0fe8af5"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/02-sql-and-databases
---

# SQL: Query Execution Order

**Source:** https://chatgpt.com/share/67299890-5e14-8001-bfdb-49bdc0fe8af5

---

In SQL, the logical processing order defines how queries are executed step-by-step. Here's a breakdown of the typical order of operations, including grouping and window functions:

## 1. FROM

Identify the source tables. If there are multiple tables, the JOIN operations are processed here.

Filters or calculations involving the ON clause for joins are applied.

## 2. WHERE

Filters rows based on specified conditions. Rows that don't meet the criteria are discarded.

Only rows that pass this filter proceed to the next steps.

## 3. GROUP BY

Groups rows that have the same values in specified columns.

This step is essential before using aggregate functions like SUM, COUNT, AVG, etc.

## 4. HAVING

Filters groups created by the GROUP BY clause.

Similar to WHERE, but it operates on grouped data (after aggregation).

## 5. SELECT

Selects the columns or expressions to return.

Calculations, including aggregate functions (e.g., SUM, AVG), are applied here.

Window functions (ROW_NUMBER(), RANK(), etc.) are also processed in this step but do not affect the number of rows; they work across rows for partitioned data.

## 6. WINDOW FUNCTIONS

Applied after the regular aggregation but before the final result is fetched.

These functions operate over a "window" or subset of rows defined using OVER() clauses.

## 7. ORDER BY

Sorts the result set based on specified columns or expressions.

It can use columns defined in SELECT, including window functions.

## 8. LIMIT/OFFSET

Restricts the number of rows returned.

LIMIT specifies how many rows to return.

OFFSET skips a specified number of rows.

---

## Summary in Logical Order

1. FROM (including JOIN)
2. WHERE
3. GROUP BY
4. HAVING
5. SELECT (and calculations, including aggregates and window functions)
6. WINDOW FUNCTIONS
7. ORDER BY
8. LIMIT/OFFSET

---

## Example

```sql
SELECT
    department,
    COUNT(employee_id) AS employee_count,
    AVG(salary) OVER(PARTITION BY department) AS avg_department_salary
FROM
    employees
WHERE
    status = 'active'
GROUP BY
    department
HAVING
    COUNT(employee_id) > 10
ORDER BY
    employee_count DESC
LIMIT 5;
```

In this example:

- FROM determines the source.
- WHERE filters active employees.
- GROUP BY groups by department.
- HAVING filters departments with more than 10 employees.
- SELECT returns the group aggregates.
- The AVG window function calculates the average salary per department.
- ORDER BY sorts the results.
- LIMIT restricts the output to the top 5.

---

## Where JOIN Comes In This Ordering

JOIN operations occur within the FROM step. In fact, the FROM step includes all operations related to data source determination, including joining tables if there are multiple tables in the query.

### Detailed Logical Order Including Joins

1. **FROM** - Defines the base table(s).
2. **JOIN** operations are processed here (e.g., INNER JOIN, LEFT JOIN, RIGHT JOIN, etc.), which combine rows from multiple tables based on specified conditions.
3. The ON clause, which sets join conditions, is also evaluated here.
4. **WHERE** - Filters rows based on conditions for individual rows.
5. **GROUP BY** - Groups rows that have the same values in specified columns.
6. **HAVING** - Filters based on conditions for grouped rows.
7. **SELECT** - Determines which columns or expressions to return. Aggregate functions and window functions are computed here.
8. **WINDOW FUNCTIONS** - Evaluates window functions over defined partitions.
9. **ORDER BY** - Sorts the results.
10. **LIMIT/OFFSET** - Restricts the number of rows returned.

### Example with JOINs

```sql
SELECT
    e.department_id,
    d.department_name,
    COUNT(e.employee_id) AS employee_count
FROM
    employees e
INNER JOIN
    departments d ON e.department_id = d.department_id
WHERE
    e.status = 'active'
GROUP BY
    e.department_id, d.department_name
HAVING
    COUNT(e.employee_id) > 10
ORDER BY
    employee_count DESC
LIMIT 5;
```

In this query:

The INNER JOIN in the FROM clause links employees and departments based on department_id.

The rest of the query follows the order as described.