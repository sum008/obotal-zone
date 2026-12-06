---
type: study-topic
area: Data Engineering
topic: "Difference in count(*), count(1), count(colName)"
source_url: "https://chatgpt.com/share/67296f59-9930-8001-894c-9440515082eb"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/02-sql-and-databases
---

# Difference in count(*), count(1), count(colName)

**Source:** https://chatgpt.com/share/67296f59-9930-8001-894c-9440515082eb

---

Here's what you'd expect from each of these counts when a column has null values:

**COUNT(*)**: This will count all rows in the table, including rows where the specified column contains a NULL value. So, COUNT(*) ignores whether the column has nulls or not.

**COUNT(1)**: This also counts all rows, similar to COUNT(*), regardless of whether the column has null values. COUNT(1) essentially evaluates the presence of each row, not the specific column content.

**COUNT(column)**: This will count only the rows where the specified column is not NULL. Any rows where column contains a NULL value will be excluded from this count.

To summarize:

- **COUNT(*)** and **COUNT(1)** will give the total number of rows.
- **COUNT(column)** will give the count of non-null values in that specific column.