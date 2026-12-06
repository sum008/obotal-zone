---
type: study-topic
area: Data Engineering
topic: "Data Engineering Concepts: Quick Refresher"
source_url: "https://chatgpt.com/share/68b044aa-ea94-800b-89d2-516ccbcd9f56"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/07-etl-and-data-engineering
---

# Data Engineering Concepts: Quick Refresher

**Source:** https://chatgpt.com/share/68b044aa-ea94-800b-89d2-516ccbcd9f56

---

## ACID and BASE Properties in Database

When we talk about databases, two different sets of properties often come up:

- **ACID properties** (traditional RDBMS like Oracle, MySQL, PostgreSQL → focus on consistency & correctness)
- **BASE properties** (NoSQL systems like Cassandra, DynamoDB → focus on availability & scalability)

### 1. ACID Properties (Relational Databases)

ACID ensures data integrity and correctness when transactions are executed.

A transaction = a single logical unit of work (like transferring ₹100 from Account A to Account B).

**(A) Atomicity**
"All or nothing." A transaction is either fully completed or fully rolled back.

*Example:* If you transfer ₹100, either the money is deducted from Account A and added to Account B, or nothing happens.

**(C) Consistency**
The database moves from one valid state to another valid state after a transaction. Constraints, rules, triggers, and referential integrity must hold true.

*Example:* If Account A had ₹500 and you transfer ₹100, after the transaction, balances must add up correctly (A=₹400, B=₹600).

**(I) Isolation**
Transactions should not interfere with each other. Even if multiple transactions run at the same time, the final result is the same as if they ran one after another.

*Example:* If two people buy the last movie ticket at the same time, only one transaction should succeed.

**(D) Durability**
Once a transaction is committed, it is permanent (even if the system crashes). Achieved via write-ahead logs, checkpoints, replication, etc.

*Example:* If money is transferred and the system crashes right after, the update still persists when the system comes back.

ACID ensures correctness but can reduce scalability and performance.

### 2. BASE Properties (NoSQL Databases)

BASE is the opposite philosophy — instead of strong consistency, it ensures availability and scalability. It comes from the CAP theorem (Consistency, Availability, Partition tolerance).

**(B) Basically Available**
The system guarantees availability (response is always given). But the data may not be the latest copy.

*Example:* Even if one replica is down, DynamoDB still responds from another replica.

**(S) Soft State**
The state of the system may change over time, even without user input. Because of replication & eventual consistency.

*Example:* You update your profile picture; one server shows the new one immediately, another shows the old one for a while.

**(E) Eventual Consistency**
Given enough time, all replicas will converge to the same state.

*Example:* A tweet might appear instantly for some users, but may take a few seconds to propagate globally.

BASE sacrifices strict consistency (like ACID) in favor of high availability, scalability, and fault tolerance.

### Quick Comparison

| Property | ACID (SQL) | BASE (NoSQL) |
| --- | --- | --- |
| Atomicity | All or nothing | Partial success possible |
| Consistency | Strong consistency | Eventual consistency |
| Isolation | Transactions isolated | Relaxed isolation |
| Durability | Guaranteed | Best-effort (via replication) |
| Use Case | Banking, finance, inventory | Social media, IoT, large-scale web apps |

**In short:**
- Use ACID when correctness is more important than speed (banks, airlines, healthcare).
- Use BASE when availability & scalability are more important (social networks, e-commerce, analytics).

---

## OLTP vs OLAP

### (A) OLTP (Online Transaction Processing)

**Purpose:** Run day-to-day business operations.

**Characteristics:**
- Small, fast, frequent transactions (INSERT, UPDATE, DELETE)
- Highly normalized schema (3NF)
- Strict ACID compliance
- Example: Banking system, airline booking, e-commerce checkout

**Example Query:** Update account balance when a payment happens.

### (B) OLAP (Online Analytical Processing)

**Purpose:** Analyze large volumes of data for decision-making.

**Characteristics:**
- Complex queries, aggregations, joins
- Read-heavy, fewer updates
- Denormalized schemas (Star Schema, Snowflake)
- ACID is respected but performance is tuned for reads
- Example: Sales trend analysis, churn prediction, revenue reports

**Example Query:** Find total sales by product category for last year.

---

## Data Warehousing

A centralized system for reporting and analytics. Stores curated, structured data (often from OLTP systems). Organizes data in facts & dimensions (Kimball/Inmon).

Examples: Amazon Redshift, Snowflake, Google BigQuery.

Follows ACID for correctness in reporting.

**Use case:** Quarterly revenue reports, executive dashboards.

---

## Data Lake

A central repository that stores raw, unstructured, semi-structured, and structured data.

- Very cheap (store in S3, ADLS, GCS)
- Schema-on-read (define schema later)
- BASE-like → not strongly consistent
- Use case: Store logs, clickstream, IoT, images, JSON, parquet

**Problem:** Data lakes become "data swamps" if unmanaged (no governance).

---

## Lakehouse (Delta Lake)

A modern solution that combines Data Lake + Data Warehouse.

- Runs on top of data lakes (S3, ADLS, GCS)
- Adds ACID guarantees and governance (solving Data Lake's BASE issues)

**Popular implementations:**
- Delta Lake (Databricks)
- Apache Iceberg (Netflix, AWS Athena)
- Apache Hudi (Uber)

### Delta Lake – Key Features

- ✅ ACID transactions → Ensures correctness (multiple jobs can read/write safely)
- ✅ Schema enforcement & evolution → Prevents "garbage data" corruption
- ✅ Time Travel → Query old versions of data
- ✅ Upserts & Deletes → MERGE INTO (great for CDC pipelines)
- ✅ Scalable → Still works on cheap object storage (S3, ADLS)

**Why important?**

Raw data lake = flexible but BASE.

Data warehouse = structured but expensive & rigid.

Delta Lake = Best of both → cheap + scalable + ACID + analytics.

---

## How They All Fit Together

| Component | Purpose | Properties | Example Tech |
| --- | --- | --- | --- |
| OLTP | Run business operations | ACID | MySQL, PostgreSQL, Oracle |
| OLAP | Analytics & BI | ACID (optimized for reads) | Redshift, Snowflake |
| Data Warehouse | Structured analytics | ACID | BigQuery, Teradata |
| Data Lake | Store raw data | BASE | S3, ADLS, GCS |
| Lakehouse (Delta Lake) | Hybrid (lake + warehouse) | ACID + scalability | Databricks Delta, Iceberg, Hudi |

---

## Other Key Data Engineering Concepts

### ETL vs ELT

- **ETL (Extract → Transform → Load):** Old approach, transform before loading into DW.
- **ELT (Extract → Load → Transform):** Modern approach, push transformations into warehouse/lakehouse.

### CDC (Change Data Capture)

Technique to capture changes in OLTP and apply them in DW or Lakehouse.

Tools: Debezium, AWS DMS, Kafka.

### Streaming vs Batch

- **Batch:** Periodic loads (daily/weekly). Example: Sales report every day.
- **Streaming:** Near real-time ingestion. Example: Fraud detection, IoT telemetry.

### Data Governance

Security, compliance, catalog, lineage. Tools: AWS Glue Data Catalog, Apache Atlas.

### Medallion Architecture (in Lakehouse)

- **Bronze:** Raw data.
- **Silver:** Cleaned, structured.
- **Gold:** Business-ready (aggregates, KPIs).

---

## Visual Mental Model

```
         OLTP (ACID) → Source Systems (ERP, CRM, Apps)
                          |
                       ETL/ELT
                          v
     ┌──────────────┐    ┌───────────────┐
     │ Data Warehouse│    │ Data Lake     │
     │ (ACID, OLAP) │    │ (BASE, raw)   │
     └──────────────┘    └───────────────┘
                \             /
                 \           /
                  \         /
                 ┌───────────────┐
                 │  Lakehouse    │ (Delta Lake / Iceberg)
                 │  (ACID + scale│
                 └───────────────┘
```

**In short:**

- ACID = correctness (OLTP, OLAP, DW, Delta).
- BASE = scalability (NoSQL, Data Lakes).
- Delta Lake / Lakehouse = Hybrid → gives you scalable ACID.

---

## How CDC Works

CDC (Change Data Capture) is one of the most important concepts in modern data engineering.

### 1. What is CDC (Change Data Capture)?

CDC = process of identifying and capturing changes (INSERT, UPDATE, DELETE) in OLTP databases (like MySQL, PostgreSQL, Oracle) and delivering those changes to downstream systems (like a data warehouse, data lake, or stream).

Instead of copying the entire table every time, CDC only moves the deltas (changes).

This makes pipelines faster, cheaper, and near real-time.

**Example:**

OLTP DB: Customer updates their address in MySQL.

CDC: Detects the change → sends only that update to Snowflake/Delta Lake.

### 2. Why Do We Need CDC?

- **Reduce costs:** Instead of full refresh, only changes are moved.
- **Near real-time analytics:** BI dashboards update quickly.
- **Data consistency:** Keep OLTP (source) and DW/Lakehouse (target) in sync.
- **Enable microservices:** Multiple services can react to DB changes via event streams.

### 3. How CDC Works (Techniques)

There are multiple approaches:

**(A) Timestamp-based CDC**

- Source table has `last_updated` column.
- Query rows where `last_updated > last_sync_time`.
- ✅ Simple, easy.
- ❌ Needs schema change, can miss deletes.

**(B) Trigger-based CDC**

- Database triggers log changes into a separate audit/change table.
- Example: AFTER UPDATE trigger inserts record into `customer_changes` table.
- ✅ Captures inserts, updates, deletes.
- ❌ Adds overhead on source DB → bad for high traffic systems.

**(C) Log-based CDC (Most Popular)**

- Reads the transaction logs (WAL, redo logs, binlogs) directly from the DB.
- Example: MySQL binlog, PostgreSQL WAL, Oracle redo logs.
- ✅ Lightweight, no schema changes, captures all events including deletes.
- ✅ Supports real-time streaming.
- ❌ More complex setup, depends on DB internals.

**Tools:**
- Debezium (Kafka-based, open-source)
- AWS DMS (Database Migration Service)
- Fivetran / Hevo / Striim (managed services)

**(D) Application-based CDC**

- Application writes to both DB + event system (dual-write).
- ✅ Simple concept.
- ❌ Risk of inconsistency if second write fails. Rarely recommended.

### 4. Example CDC Flow (E-commerce Orders)

1. Customer places an order → orders table in PostgreSQL is updated.
2. CDC connector (Debezium) reads WAL log and captures new row.
3. CDC system converts it into an event → `{order_id:123, status:'confirmed'}`.
4. Event is published to Kafka topic (or Kinesis).
5. Downstream consumers:
   - Data Lake (S3 + Delta Lake) → for analytics.
   - Data Warehouse (Snowflake/Redshift) → for reporting.
   - Fraud detection service → real-time checks.

### 5. CDC in Action (Mini Example)

Suppose we have a MySQL customers table:

| id | name | city | last_updated |
| --- | --- | --- | --- |
| 1 | Alice | London | 2025-08-25 12:00:00 |
| 2 | Bob | Delhi | 2025-08-25 12:05:00 |

**Insert event:**

```json
{
  "op": "c",   // create
  "before": null,
  "after": { "id": 3, "name": "Charlie", "city": "Paris" }
}
```

**Update event:**

```json
{
  "op": "u",   // update
  "before": { "id": 2, "name": "Bob", "city": "Delhi" },
  "after": { "id": 2, "name": "Bob", "city": "Mumbai" }
}
```

**Delete event:**

```json
{
  "op": "d",   // delete
  "before": { "id": 1, "name": "Alice", "city": "London" },
  "after": null
}
```

These events can be consumed by Spark Structured Streaming or Flink to update a Delta table with MERGE INTO.

### 6. CDC + Delta Lake (Real Use Case)

Delta Lake works really well with CDC because:

- Upserts (MERGE INTO) → handle changes directly.
- ACID transactions → no duplicates, no corruption.
- Time Travel → audit historical states.

**Example SQL in Delta:**

```sql
MERGE INTO customers c
USING updates u
ON c.id = u.id
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *
```

### 7. Visual Flow

```
     OLTP DB (MySQL/Postgres/Oracle)
                │
          (Log-based CDC)
                │
        ┌───────▼────────┐
        │ Kafka / Kinesis │  ← Event Stream
        └───────▲────────┘
                │
   ┌────────────┼────────────┐
   │            │            │

 Data Lake   Data Warehouse  Realtime Apps
 (S3+Delta)  (Snowflake)     (Fraud detection)
```

**In short:**

- CDC = captures only changes instead of full refresh.
- Implemented via timestamps, triggers, or log-based methods.
- Best practice today = Log-based CDC + Streaming + Lakehouse (Delta, Iceberg).