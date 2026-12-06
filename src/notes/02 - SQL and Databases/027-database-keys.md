---
type: study-topic
area: Data Engineering
topic: "Database Keys"
source_url: "https://chatgpt.com/share/6729ec47-5ca0-8001-9f06-5e04f1ed08f3"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/02-sql-and-databases
---

# Database Keys

**Source:** https://chatgpt.com/share/6729ec47-5ca0-8001-9f06-5e04f1ed08f3

---

In databases, keys are attributes or sets of attributes that help uniquely identify records in a table. Here's a breakdown of the main types of keys:

## 1. Primary Key

Uniquely identifies each record in a table.

Cannot be NULL.

Each table can have only one primary key.

**Example:** StudentID in a Students table.

## 2. Candidate Key

Any column (or combination of columns) that can uniquely identify rows in a table.

There can be multiple candidate keys in a table.

**Example:** EmployeeID and Email in an Employees table if both are unique.

## 3. Super Key

A set of one or more columns that can uniquely identify a row in a table.

Superkeys include candidate keys but may also include additional columns.

**Example:** {EmployeeID, DepartmentID} is a super key if EmployeeID alone can uniquely identify records.

## 4. Alternate Key

A candidate key that isn't chosen as the primary key.

Used when there are multiple candidate keys.

**Example:** In a Users table, if Username and Email are candidate keys and Username is the primary key, Email becomes an alternate key.

## 5. Foreign Key

A field in one table that uniquely identifies a row in another table.

Enforces a relationship between tables.

**Example:** CustomerID in an Orders table refers to CustomerID in a Customers table.

## 6. Composite Key

A key that consists of two or more columns to uniquely identify a row.

Typically used when a single column is not sufficient for uniqueness.

**Example:** {OrderID, ProductID} in an OrderDetails table if neither alone is unique.

## 7. Unique Key

Ensures that all values in a column or a set of columns are unique across the table.

Unlike primary keys, unique keys can accept a single NULL value.

**Example:** SocialSecurityNumber in a Citizens table.

## 8. Surrogate Key

An artificially generated key, usually numeric, that serves as a unique identifier.

Often used when a natural primary key is absent or not suitable.

**Example:** Auto-incremented UserID in a Users table.

---

Each type of key serves specific purposes for ensuring data integrity and defining relationships in a relational database.