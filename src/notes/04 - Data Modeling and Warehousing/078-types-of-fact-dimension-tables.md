---
type: study-topic
area: Data Engineering
topic: "Types of Fact & Dimension Tables"
source_url: "https://chatgpt.com/share/68ac64da-9688-800b-bc12-9bb06c20443b"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/04-data-modeling-and-warehousing
---

# Types of Fact & Dimension Tables

**Source:** https://chatgpt.com/share/68ac64da-9688-800b-bc12-9bb06c20443b

---

## Overview

In dimensional modeling (per Kimball methodology), we deal with **fact tables** (numerical measurements of business processes) and **dimension tables** (descriptive attributes that provide context).

---

## 1. Types of Fact Tables

### A. Transactional Fact Table

| Attribute | Description |
|-----------|-------------|
| **Definition** | Records events at the most detailed (lowest) level of granularity |
| **Purpose** | Capture business transactions (one row per event) |

**Example:** `Sales_Fact` — one row per sales order line item

| Order_ID | Product_ID | Customer_ID | Date_ID | Quantity_Sold | Sales_Amount |
|----------|------------|-------------|---------|---------------|--------------|
| 1001 | P001 | C001 | 20240115 | 2 | 150.00 |
| 1001 | P002 | C001 | 20240115 | 1 | 75.00 |

---

### B. Periodic Snapshot Fact Table

| Attribute | Description |
|-----------|-------------|
| **Definition** | Captures the state of a process at a regular interval (daily, weekly, monthly) |
| **Purpose** | Useful for trend analysis |

**Example:** `Inventory_Snapshot_Fact` — captured daily

| Date_ID | Product_ID | Store_ID | Quantity_On_Hand |
|---------|------------|----------|------------------|
| 20240115 | P001 | S001 | 50 |
| 20240116 | P001 | S001 | 45 |

---

### C. Accumulating Snapshot Fact Table

| Attribute | Description |
|-----------|-------------|
| **Definition** | Tracks the lifecycle of a process with start and end dates |
| **Purpose** | Useful for processes with a clear beginning, middle, and end |

**Example:** `Order_Fulfillment_Fact`

| Order_ID | Order_Date | Ship_Date | Delivery_Date | Return_Date | Status |
|----------|------------|-----------|---------------|-------------|--------|
| 1001 | 2024-01-15 | 2024-01-16 | 2024-01-18 | NULL | Delivered |
| 1002 | 2024-01-15 | 2024-01-17 | NULL | NULL | Shipped |

---

### D. Factless Fact Table

| Attribute | Description |
|-----------|-------------|
| **Definition** | Contains only keys to dimensions, no numeric measures |
| **Purpose** | Used to capture events or conditions |

**Types:**
- **Event Tracking:** Student attendance fact (records who attended which class)
- **Coverage/Conditions:** Which promotions were available to which products in which stores

**Example:** `Promotion_Eligibility_Fact`

| Product_ID | Customer_ID | Promotion_ID |
|------------|-------------|--------------|
| P001 | C001 | PROMO001 |
| P002 | C001 | PROMO001 |

---

### E. Aggregate Fact Table

| Attribute | Description |
|-----------|-------------|
| **Definition** | Stores pre-summarized data for faster reporting |
| **Purpose** | Performance optimization |

**Example:** `Monthly_Sales_Fact`

| Month_ID | Product_ID | Total_Sales_Amount | Total_Quantity_Sold |
|----------|------------|--------------------|---------------------|
| 202401 | P001 | 45000.00 | 300 |
| 202401 | P002 | 22500.00 | 150 |

---

## 2. Types of Dimension Tables

### A. Conformed Dimension

| Attribute | Description |
|-----------|-------------|
| **Definition** | A dimension shared across multiple fact tables, ensuring consistency |

**Example:** `Date_Dim` used in both `Sales_Fact` and `Inventory_Fact`

---

### B. Slowly Changing Dimension (SCD)

| Attribute | Description |
|-----------|-------------|
| **Definition** | Dimensions where attributes change over time |

| Type | Behavior | Example |
|------|----------|---------|
| **Type 1** | Overwrite old data (no history) | Customer's address updated directly |
| **Type 2** | Keep full history with versioning | Customer moves → new row with Start_Date, End_Date |
| **Type 3** | Limited history (previous + current) | Store's current and previous region in same row |

---

### C. Role-Playing Dimension

| Attribute | Description |
|-----------|-------------|
| **Definition** | Same dimension used multiple times in a fact table with different roles |

**Example:** `Date_Dim` used as `Order_Date`, `Ship_Date`, `Delivery_Date` in `Sales_Fact`

---

### D. Degenerate Dimension

| Attribute | Description |
|-----------|-------------|
| **Definition** | A dimension key stored in the fact table without a separate dimension table |

**Example:** `Order_Number` stored in `Sales_Fact` (no descriptive attributes, so no separate dimension)

---

### E. Junk Dimension

| Attribute | Description |
|-----------|-------------|
| **Definition** | Combines miscellaneous low-cardinality flags/attributes into one dimension to avoid cluttering the fact |

**Example:** `Order_Flags_Dim`

| Order_Flags_SK | Is_Priority_Flag | Gift_Wrap_Flag | Returnable_Flag |
|----------------|------------------|----------------|-----------------|
| 1 | Y | N | Y |
| 2 | N | Y | N |
| 3 | Y | Y | Y |

---

### F. Inferred Dimension

| Attribute | Description |
|-----------|-------------|
| **Definition** | Placeholder row created in a dimension when fact arrives before complete dimension data |

**Example:** Sales order fact arrives with new `Customer_ID`, but customer details not yet available → Insert dummy row in `Customer_Dim`

---

### G. Shrunken Dimension

| Attribute | Description |
|-----------|-------------|
| **Definition** | A subset of a larger dimension used for aggregated fact tables |

**Example:** `Date_Dim` (full) vs `Month_Dim` (shrunken for monthly aggregates)

---

### H. Bridge Table (Helper for Many-to-Many)

| Attribute | Description |
|-----------|-------------|
| **Definition** | Helps model many-to-many relationships between facts and dimensions |

**Example:** A customer can have multiple accounts, and accounts can belong to multiple customers → Need `Customer_Account_Bridge`

| Customer_SK | Account_SK |
|-------------|------------|
| C001 | A001 |
| C001 | A002 |
| C002 | A002 |

---

## Summary Reference Tables

### Fact Table Types

| Fact Table Type | Example |
|-----------------|---------|
| Transactional Fact | Sales per order line |
| Periodic Snapshot | Daily inventory levels |
| Accumulating Snapshot | Order fulfillment process |
| Factless Fact | Student attendance, promotion eligibility |
| Aggregate Fact | Monthly sales summary |

---

### Dimension Table Types

| Dimension Table Type | Example |
|----------------------|---------|
| Conformed Dimension | Date, Customer shared across facts |
| Slowly Changing Dimension | Customer address changes (Type 1/2/3) |
| Role-Playing Dimension | Order_Date, Ship_Date from Date_Dim |
| Degenerate Dimension | Order number in Sales_Fact |
| Junk Dimension | Flags combined into single dimension |
| Inferred Dimension | Placeholder Customer when details missing |
| Shrunken Dimension | Month_Dim from Date_Dim |
| Bridge Table | Customer-Account relationship |

---

## Star Schema Visualization Example

```
                    ┌─────────────┐
                    │ dim_customer │
                    └──────┬──────┘
                           │
                           ▼
┌──────────────┐    ┌─────────────┐    ┌──────────────┐
│ dim_product  │◄───│ sales_fact  │───►│  dim_date    │
└──────────────┘    └─────────────┘    └──────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │ dim_store   │
                    └─────────────┘
```

---

## Related Topics

- [[044-data-modeling-master-table-cumulative-table-design-backfilling-olap-cube]] — Master tables, cumulative design
- [[056-ual-data-model]] — Airline data model with fact/dimension examples
- [[035-data-modeling-concepts]] — Data modeling fundamentals