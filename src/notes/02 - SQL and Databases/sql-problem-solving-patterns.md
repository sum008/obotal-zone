---
type: study-topic
area: SQL
topic: "SQL Problem Patterns"
source_status: "curated study note; original source preserved in attachments"
tags:
  - data-engineering/study-note
  - data-engineering/02-sql-and-databases
---

# SQL Problem-Solving Patterns

> Most SQL interview and analytics problems are variations of a small number of patterns. The key is to identify the required **output grain**, the relationship between rows, and the time or grouping logic before writing the query.

**Related subject:** [[SQL and Databases]] · [[Data Engineering Home]]

## How to approach an unfamiliar SQL problem

1. **Define the output grain.** One row per customer, order, date, session, product, or group?
2. **Identify the relationship.** Are you comparing rows, finding missing rows, grouping sequences, or aggregating?
3. **Choose the pattern.** Window function, aggregation, join, set operation, or recursive query?
4. **Handle ties and duplicates.** Decide whether ties should all be returned and whether duplicate source rows are meaningful.
5. **Check edge cases.** NULLs, same timestamps, missing dates, multiple events, and empty groups.
6. **Validate the grain.** Confirm that joins have not multiplied rows and aggregation has not removed required detail.

## Pattern map

```mermaid
flowchart TD
    A["Understand the requirement"] --> B["Define output grain"]
    B --> C{"What must the query do?"}
    C --> D["Find sequence boundaries"]
    C --> E["Rank rows within groups"]
    C --> F["Compare neighboring rows"]
    C --> G["Aggregate while retaining detail"]
    C --> H["Find missing or overlapping sets"]
    C --> I["Reshape or calculate metrics"]
    D --> J["Gaps and islands / sessionization"]
    E --> K["Top-N / latest row"]
    F --> L["LAG / LEAD / self-join"]
    G --> M["Window aggregates / conditional aggregation"]
    H --> N["Anti-join / set operations"]
    I --> O["Pivot / ratios / rolling windows"]
```

## Quick pattern recognition table

| Requirement clue | Pattern | Common SQL tools |
|---|---|---|
| Consecutive dates, IDs, or values | Gaps and islands | `ROW_NUMBER`, `LAG`, date arithmetic |
| Highest N in each category | Top-N per group | `ROW_NUMBER`, `RANK`, `DENSE_RANK` |
| Latest row per entity | Latest-record selection | `ROW_NUMBER`, timestamp ordering |
| Running total or cumulative count | Window aggregation | `SUM() OVER`, `COUNT() OVER` |
| Moving average over recent rows | Rolling window | `ROWS` / `RANGE` frame |
| Compare with previous or next event | Neighbor comparison | `LAG`, `LEAD` |
| Entities with no matching record | Anti-join | `NOT EXISTS`, `LEFT JOIN ... IS NULL` |
| A but not B / both A and B | Set comparison | `EXCEPT`, `INTERSECT`, joins |
| Parent-child or same-table comparison | Self-join / recursion | Self-join, recursive CTE |
| Events separated by inactivity | Sessionization | `LAG`, cumulative `SUM` |
| Rows become columns | Pivot | Conditional aggregation |
| Percentage, share, or conversion rate | Ratio calculation | Conditional aggregation, safe division |

---

## 1. Gaps and islands

### Problem shape

Find continuous sequences of dates or numbers, and identify where a sequence starts and ends. An *island* is a consecutive run; a *gap* separates two islands.

Typical clues:
- Consecutive login days
- Consecutive order numbers
- Continuous employment periods
- Streaks of activity

### Example: login streaks per user

Assume `logins(user_id, login_date)` has at most one row per user per date.

```sql
WITH numbered AS (
    SELECT
        user_id,
        login_date,
        login_date
          - ROW_NUMBER() OVER (
                PARTITION BY user_id
                ORDER BY login_date
            )::int AS island_key
    FROM logins
)
SELECT
    user_id,
    MIN(login_date) AS streak_start,
    MAX(login_date) AS streak_end,
    COUNT(*) AS consecutive_days
FROM numbered
GROUP BY user_id, island_key
ORDER BY user_id, streak_start;
```

**Why it works:** for consecutive dates, both the date and row number increase by one. Subtracting the row number produces the same key throughout a consecutive run. A missing date changes the key and starts a new island.

**Important:** deduplicate `(user_id, login_date)` first if multiple logins per day are possible. The cast and date arithmetic above are PostgreSQL-oriented; syntax differs across database engines.

## 2. Top-N rows per group

### Problem shape

Return the highest, lowest, newest, or otherwise best N rows inside each group.

Typical clues:
- Highest-paid employees per department
- Three best-selling products per category
- Latest five events per customer

### Example: top three salaries per department

```sql
WITH ranked AS (
    SELECT
        employee_id,
        department_id,
        salary,
        ROW_NUMBER() OVER (
            PARTITION BY department_id
            ORDER BY salary DESC, employee_id
        ) AS row_num
    FROM employees
)
SELECT
    employee_id,
    department_id,
    salary
FROM ranked
WHERE row_num <= 3
ORDER BY department_id, row_num;
```

Choose the ranking function based on tie semantics:

| Function | Tie behavior | Typical use |
|---|---|---|
| `ROW_NUMBER()` | Always assigns a unique sequence | Exactly N rows |
| `RANK()` | Ties share rank; next rank has a gap | Competition ranking |
| `DENSE_RANK()` | Ties share rank; no rank gap | Top N distinct values |

If the requirement says “include everyone tied for third place,” use `RANK()` or `DENSE_RANK()` rather than `ROW_NUMBER()`.

## 3. Deduplication and latest-record selection

### Problem shape

Several records exist for an entity, but only one should represent its latest or preferred state.

Typical clues:
- Latest customer address
- Most recent status per order
- Keep the newest event for each device

### Example: latest address per customer

```sql
WITH ranked AS (
    SELECT
        customer_id,
        address,
        updated_at,
        ROW_NUMBER() OVER (
            PARTITION BY customer_id
            ORDER BY updated_at DESC, address_id DESC
        ) AS row_num
    FROM customer_address
)
SELECT
    customer_id,
    address,
    updated_at
FROM ranked
WHERE row_num = 1;
```

The second ordering column makes the result deterministic when timestamps tie. Use a stable unique key for that tie-breaker.

**Data-engineering note:** this query selects a current/latest row; it does not by itself implement a full SCD Type 2 history. SCD2 preserves prior versions with effective dates and a current-row indicator.

## 4. Running totals and cumulative metrics

### Problem shape

Calculate a value that accumulates as rows progress through an ordering.

Typical clues:
- Running sales
- Cumulative sign-ups
- Account balance over time

### Example: daily sales and cumulative sales

```sql
WITH daily AS (
    SELECT
        order_date,
        SUM(amount) AS daily_sales
    FROM orders
    GROUP BY order_date
)
SELECT
    order_date,
    daily_sales,
    SUM(daily_sales) OVER (
        ORDER BY order_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_sales
FROM daily
ORDER BY order_date;
```

The `GROUP BY` establishes one row per date. The window sum then accumulates those daily rows without collapsing them into a single result.

Use an explicit frame when row-by-row accumulation is intended. The default frame can behave differently when ordering values are duplicated.

## 5. Rolling windows and moving averages

### Problem shape

Calculate a metric over a moving period or a fixed number of preceding rows.

### Example: average of the current date and previous six daily rows

```sql
SELECT
    metric_date,
    daily_revenue,
    AVG(daily_revenue) OVER (
        ORDER BY metric_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS seven_row_average
FROM daily_revenue
ORDER BY metric_date;
```

This is a seven-row window, not necessarily seven calendar days. If dates are missing, first build or join to a complete date spine. For value-based time ranges, consider a `RANGE` frame where supported by the database.

## 6. Compare the previous or next row: LAG and LEAD

### Problem shape

Compare the current row with a neighboring row in an ordered sequence.

Typical clues:
- Sales increased compared with yesterday
- Detect status changes
- Find time between consecutive events

### Example: days when sales increased

```sql
WITH compared AS (
    SELECT
        sales_date,
        sales,
        LAG(sales) OVER (ORDER BY sales_date) AS previous_sales
    FROM daily_sales
)
SELECT
    sales_date,
    sales,
    previous_sales
FROM compared
WHERE sales > previous_sales
ORDER BY sales_date;
```

`LAG` reads a preceding row; `LEAD` reads a following row. The first row has no previous value, so `LAG` returns `NULL` unless a default is supplied.

## 7. Conditional aggregation

### Problem shape

Calculate several category-specific metrics from the same set of rows.

Typical clues:
- Successful and failed transactions per day
- Count of active and inactive users
- Revenue by payment type

### Example: success and failure counts per day

```sql
SELECT
    transaction_date,
    SUM(CASE WHEN status = 'SUCCESS' THEN 1 ELSE 0 END) AS success_count,
    SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) AS failed_count,
    COUNT(*) AS total_count
FROM transactions
GROUP BY transaction_date
ORDER BY transaction_date;
```

This is often the most portable way to create pivot-like metrics. Some databases also support `COUNT(*) FILTER (WHERE ...)`.

## 8. Anti-joins: find records with no match

### Problem shape

Return rows from one dataset for which no related row exists in another dataset.

Typical clues:
- Customers who never ordered
- Products without sales
- Parent records with no child records

### Example: customers who have never placed an order

```sql
SELECT
    c.customer_id
FROM customers AS c
WHERE NOT EXISTS (
    SELECT 1
    FROM orders AS o
    WHERE o.customer_id = c.customer_id
);
```

`NOT EXISTS` expresses the requirement directly and avoids the NULL trap that can occur with `NOT IN` when the subquery contains NULL values.

An alternative is `LEFT JOIN ... WHERE right_side.key IS NULL`; ensure the tested right-side column cannot be NULL in a genuine match.

## 9. Set comparisons

### Problem shape

Compare membership across two result sets.

| Requirement | Set operation |
|---|---|
| In A but not B | `EXCEPT` |
| In both A and B | `INTERSECT` |
| In A or B | `UNION` |

### Example: users who logged in but never purchased

```sql
SELECT user_id
FROM logins

EXCEPT

SELECT user_id
FROM purchases;
```

`EXCEPT` removes duplicates in standard usage. Use `EXCEPT ALL` where supported if duplicate multiplicity matters. Set operators generally require the same number of columns with compatible data types.

## 10. Self-joins and hierarchy problems

### Problem shape

Relate rows in a table to other rows in the same table.

Typical clues:
- Employee and manager
- Compare each transaction with another transaction
- Find pairs of related records

### Example: employees earning more than their managers

```sql
SELECT
    e.employee_id,
    e.salary AS employee_salary,
    m.employee_id AS manager_id,
    m.salary AS manager_salary
FROM employees AS e
JOIN employees AS m
    ON e.manager_id = m.employee_id
WHERE e.salary > m.salary;
```

The aliases represent two logical roles played by the same physical table. For deeper hierarchies, a recursive CTE is usually more suitable than repeatedly chaining self-joins.

## 11. Sessionization

### Problem shape

Group a user's events into sessions. A new session begins when the gap from the previous event exceeds a chosen inactivity threshold.

### Example: start a new session after 30 minutes of inactivity

```sql
WITH previous_event AS (
    SELECT
        user_id,
        event_time,
        LAG(event_time) OVER (
            PARTITION BY user_id
            ORDER BY event_time
        ) AS previous_event_time
    FROM events
),
session_starts AS (
    SELECT
        user_id,
        event_time,
        CASE
            WHEN previous_event_time IS NULL THEN 1
            WHEN event_time - previous_event_time > INTERVAL '30 minutes' THEN 1
            ELSE 0
        END AS starts_new_session
    FROM previous_event
),
numbered AS (
    SELECT
        user_id,
        event_time,
        SUM(starts_new_session) OVER (
            PARTITION BY user_id
            ORDER BY event_time
            ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS session_number
    FROM session_starts
)
SELECT
    user_id,
    session_number,
    MIN(event_time) AS session_start,
    MAX(event_time) AS session_end,
    COUNT(*) AS event_count
FROM numbered
GROUP BY user_id, session_number
ORDER BY user_id, session_number;
```

This example uses PostgreSQL interval syntax. If two events can share the same timestamp, add a deterministic event identifier to the window ordering.

## 12. Pivot and unpivot

### Problem shape

- **Pivot:** turn category values into separate columns.
- **Unpivot:** turn multiple columns into rows.

### Example: revenue by payment method

```sql
SELECT
    order_date,
    SUM(CASE WHEN payment_method = 'CARD' THEN amount ELSE 0 END) AS card_revenue,
    SUM(CASE WHEN payment_method = 'UPI' THEN amount ELSE 0 END) AS upi_revenue,
    SUM(CASE WHEN payment_method = 'CASH' THEN amount ELSE 0 END) AS cash_revenue
FROM payments
GROUP BY order_date
ORDER BY order_date;
```

Conditional aggregation is widely supported. Native `PIVOT` and `UNPIVOT` syntax is database-specific.

## 13. Ratios, percentages, and conversion rates

### Problem shape

Calculate a numerator divided by a denominator, often within a group.

Typical clues:
- Conversion rate
- Failure percentage
- Share of total revenue
- Average order value

### Example: daily payment success rate

```sql
SELECT
    payment_date,
    SUM(CASE WHEN status = 'SUCCESS' THEN 1 ELSE 0 END) AS successful_payments,
    COUNT(*) AS total_payments,
    100.0
      * SUM(CASE WHEN status = 'SUCCESS' THEN 1 ELSE 0 END)
      / NULLIF(COUNT(*), 0) AS success_rate_pct
FROM payments
GROUP BY payment_date
ORDER BY payment_date;
```

`NULLIF(denominator, 0)` prevents division-by-zero errors. Multiplying by `100.0` encourages decimal arithmetic rather than integer division.

## 14. Find overlapping date ranges

### Problem shape

Determine whether two validity periods overlap. This appears in booking, employee assignment, subscription, and SCD validity problems.

Two half-open intervals `[start, end)` overlap when each starts before the other ends.

### Example: overlapping room bookings

```sql
SELECT
    a.booking_id AS booking_a,
    b.booking_id AS booking_b,
    a.room_id
FROM bookings AS a
JOIN bookings AS b
    ON a.room_id = b.room_id
   AND a.booking_id < b.booking_id
   AND a.start_time < b.end_time
   AND b.start_time < a.end_time;
```

This assumes end times are exclusive and intervals are valid. If end times are inclusive, or NULL means “still active,” adjust the comparison rules explicitly.

## 15. Recursive CTEs: hierarchical traversal

### Problem shape

Walk a parent-child hierarchy of unknown depth, such as an org chart or category tree.

### Example: list all reports below a manager

```sql
WITH RECURSIVE org AS (
    SELECT
        employee_id,
        manager_id,
        0 AS hierarchy_level
    FROM employees
    WHERE employee_id = 100

    UNION ALL

    SELECT
        e.employee_id,
        e.manager_id,
        o.hierarchy_level + 1
    FROM employees AS e
    JOIN org AS o
        ON e.manager_id = o.employee_id
)
SELECT
    employee_id,
    manager_id,
    hierarchy_level
FROM org
ORDER BY hierarchy_level, employee_id;
```

Production queries should account for cycles or malformed hierarchy data. Some database engines provide cycle-detection syntax; otherwise track visited keys.

---

## A practical decision checklist

Before finalizing a pattern-based query, ask:

- **Grain:** Does every output row represent exactly what the requirement asks for?
- **Duplicates:** Should duplicates be preserved, removed, or ranked?
- **Ties:** Should all tied rows be returned?
- **Ordering:** Is the window ordering deterministic?
- **NULLs:** What should happen when values or join keys are NULL?
- **Time:** Are boundaries inclusive or exclusive? Are missing dates possible?
- **Join cardinality:** Can a one-to-many join multiply measures?
- **Portability:** Is the syntax specific to PostgreSQL, SQL Server, Snowflake, Spark SQL, or another engine?

## Mental model

Most SQL problems are combinations of a few operations:

1. **Filter** rows (`WHERE`)
2. **Relate** rows (`JOIN`, set operators)
3. **Group** rows (`GROUP BY`)
4. **Order and compare** rows (window functions)
5. **Reshape** results (conditional aggregation, pivot)
6. **Traverse** relationships (recursive CTEs)

Learn to recognize the data relationship first. The SQL syntax is the implementation detail.

## Related concepts

- [[SQL and Databases]]
- [[010-sql-query-execution-order]]
- [[029-sql-range-vs-row]]
- [[027-database-keys]]
- [[012-postgresql-date-string-functions]]
