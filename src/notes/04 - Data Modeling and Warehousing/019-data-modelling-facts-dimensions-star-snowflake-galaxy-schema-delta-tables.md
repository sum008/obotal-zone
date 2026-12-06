---
type: study-topic
area: Data Engineering
topic: "Data Modelling: Facts, Dimensions, Star, Snowflake, Galaxy Schema, Delta Tables"
source_url: "https://chatgpt.com/share/6729a029-9200-8001-a62d-9c27b4cb478e"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/04-data-modeling-and-warehousing
---

# Data Modelling: Facts, Dimensions, Star, Snowflake, Galaxy Schema, Delta Tables

**Source:** https://chatgpt.com/share/6729a029-9200-8001-a62d-9c27b4cb478e

---

## 1. Facts and Dimensions Tables

To understand data warehouse schemas, first understand what fact and dimension tables are — they form the building blocks.

### Fact Table

Think of a fact table as the main "event log" of your data warehouse. Each row represents a measurable or observable event.

For example, in a retail store, a sale could be an event, and each sale would be logged in the fact table with details like:
- Quantity sold
- Sale amount
- Discount applied
- Date of sale

These details are called **facts** because they're raw numbers or measurements.

### Dimension Table

Dimension tables add context to the facts. They describe the "who, what, where, and when" surrounding each fact.

If your fact table logs each sale, the dimension tables will tell you more about:
- **Who** bought it (e.g., customer details)
- **What** was bought (e.g., product details)
- **When** it was bought (e.g., time details)
- **Where** it was bought (e.g., store location)

Each dimension table contains descriptive, categorical data organized around a primary key (e.g., Product ID, Customer ID).

### Example

Let's say you run a retail store and want to analyze sales data:

**Fact Table:** Stores each sale with details like Sale_ID, Product_ID, Quantity, Total Price, Date_ID.

**Dimension Tables:**
- Product Dimension Table: Product_ID, Product Name, Category, Price
- Customer Dimension Table: Customer_ID, Name, Age Group, Region
- Date Dimension Table: Date_ID, Day, Month, Year

When you want to analyze total sales in a certain region or for a specific product, you use the fact table for raw numbers and dimension tables to add meaning.

---

## 2. Star Schema

A star schema is the simplest form of data warehouse schema, named because the layout resembles a star shape.

### Structure
- The fact table is at the center
- Dimension tables "radiate" out from the fact table, each connecting directly

### Example

Continuing with the retail store example:

The central **Sales Fact Table** includes: Sale_ID, Product_ID, Customer_ID, Quantity Sold, Total Sale Amount, Date_ID.

Each dimension table links to the Sales Fact Table by a foreign key:
- Product Dimension Table links by Product_ID
- Customer Dimension Table links by Customer_ID
- Date Dimension Table links by Date_ID

When you query the star schema, you join the fact table to dimension tables as needed. The simplicity makes them fast for queries, especially when analyzing high-level trends.

---

## 3. Snowflake Schema

A snowflake schema extends the star schema by adding more layers of organization.

### Structure
- The fact table is still central
- Some dimension tables are "normalized" — broken down into additional tables to remove redundancy
- This structure resembles a snowflake with multiple branches

### Example

In our retail example, the Product Dimension Table is normalized to separate categories from product details:

- **Product Table:** Product_ID, Product Name, Category_ID
- **Category Table:** Category_ID, Category Name

Instead of all product information in one table, there's now a Product Table and a Category Table. When you query, you join these dimension tables back together with the fact table.

This normalization reduces data redundancy but requires more joins, which can slow down query performance for large datasets.

---

## 4. Fact Constellation Schema (Galaxy Schema)

A fact constellation schema (galaxy schema) includes multiple fact tables that share some dimension tables.

### Structure

Imagine analyzing both Sales and Inventory. Each event (a sale or inventory change) has its own fact table, but both reference shared dimension tables.

### Example

In a retail setting:
- **Sales Fact Table** for sales information
- **Inventory Fact Table** for tracking stock levels
- **Shared Dimension Tables** for Product, Customer, and Date data

Since each fact table relates to the same dimension tables, the schema looks like a constellation. Powerful for analyzing multiple business processes, but more complex to manage.

---

## Key Differences and Use Cases

| Schema | Best For |
| --- | --- |
| **Star Schema** | Simple, high-performance queries with minimal joins. Often used in simpler reporting environments. |
| **Snowflake Schema** | More normalized, reduces data redundancy. Used when storage is a priority. Requires more complex joins. |
| **Fact Constellation Schema** | Analyzing multiple related processes (like sales and inventory). Added complexity. |

---

## 5. Delta Tables

In data warehousing and data engineering, Delta tables are a type of data table optimized for handling large, constantly updated datasets, typically used with Delta Lake — a storage layer built on top of distributed file systems like Apache Spark or Databricks.

Delta tables help manage streaming and batch data updates efficiently, addressing challenges like consistency, data versioning, and efficient querying in big data environments.

### What Makes Delta Tables Special?

**ACID Transactions:** Support Atomicity, Consistency, Isolation, Durability — standard in traditional databases but uncommon in distributed storage.

| Property | Description |
| --- | --- |
| Atomicity | All parts of a transaction succeed or none do |
| Consistency | Data integrity rules enforced |
| Isolation | Transactions don't interfere with each other |
| Durability | Once committed, permanently stored even after crash |

**Data Versioning (Time Travel):** Delta tables keep historical snapshots, allowing "time travel" to query data as it was at a specific point. Useful for auditing, troubleshooting, data lineage.

**Efficient Data Merges:** Support MERGE operations — match records on a condition (like primary key) and insert, update, or delete as needed. Useful when data updates come from multiple sources.

**Schema Enforcement and Evolution:** Enforce schema (data types, structure), preventing incompatible data. Also allow schema evolution when requirements change.

**Streaming and Batch Support:** Support both streaming and batch processing — real-time updates or bulk ETL pipelines.

---

### How Delta Tables Work: Example

Imagine a large e-commerce platform recording transactional data (orders) and customer behavior data (website clicks) in real time.

**Data Ingestion:** Orders and customer activity streamed in real time. Delta table handles both real-time streaming and batch uploads.

**Data Management:** MERGE capability lets you update or insert new records for existing customers. If a customer changes address, only the relevant row updates.

**Data Consistency:** ACID-compliant — if failure during update, rolls back changes, keeping data consistent.

**Historical Querying (Time Travel):** Query Delta table as it was at a specific point in time (e.g., for returns or audits).

---

### Practical Use Cases

- **Data Lakehouse Implementations:** Combine flexibility of data lakes with structure of warehouses
- **Real-Time Analytics:** Finance, retail, logistics — quick insights and decision-making
- **Machine Learning Pipelines:** Version-controlled datasets for iterative model training
- **Compliance and Auditing:** Healthcare, finance — time-travel feature for traceable data record

---

### Delta Table Operations: Core Commands

**Creating a Delta Table:**
```sql
CREATE TABLE delta.`/path/to/table` (
    id INT, name STRING, amount DOUBLE
) USING DELTA;
```

**Inserting Data:**
```sql
INSERT INTO delta.`/path/to/table`
VALUES (1, 'Alice', 100.0);
```

**MERGE (Upsert):**
```sql
MERGE INTO delta.`/path/to/table` as target
USING updates as source
ON target.id = source.id
WHEN MATCHED THEN
  UPDATE SET target.amount = source.amount
WHEN NOT MATCHED THEN
  INSERT (id, name, amount) VALUES (source.id, source.name, source.amount);
```

**Time Travel Query:**
```sql
SELECT * FROM delta.`/path/to/table@v1`;  -- Querying a previous version
```

**Vacuum (Deleting Old Versions):**
```sql
VACUUM delta.`/path/to/table` RETAIN 7 DAYS;  -- Deletes files older than 7 days
```

---

Delta tables are essentially "smart" tables that allow flexible, high-performance data storage with powerful features for real-time, reliable data processing.