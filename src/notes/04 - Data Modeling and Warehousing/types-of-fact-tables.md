---
title: "Types of Fact Tables"
aliases: ["Fact Table Patterns", "Transaction Periodic Accumulated Snapshot"]
tags: [data-modeling, dimensional-modeling, fact-tables]
---

# Types of Fact Tables

Fact-table patterns are different ways to represent business processes over time. The three foundational patterns are **transaction**, **periodic snapshot**, and **accumulated snapshot**. They are not interchangeable: each answers a different kind of analytical question.

## 1. Start with the business process

Before choosing a fact-table type, ask what the business is trying to measure.

- Did an event happen? → Transaction fact.
- What was the state or measurement at a regular point in time? → Periodic snapshot fact.
- How is one process progressing through known milestones? → Accumulated snapshot fact.

```mermaid
flowchart TD
    A["Identify business process"] --> B{"What does one row represent?"}
    B -->|"An individual event"| C["Transaction fact"]
    B -->|"Entity state at regular intervals"| D["Periodic snapshot fact"]
    B -->|"One end-to-end lifecycle"| E["Accumulated snapshot fact"]
```

## 2. Transaction fact table

A transaction fact records an individual business event at its natural, usually atomic, grain.

**Example:** a wallet payment.

| transaction_id | customer_id | event_time | status | amount |
|---|---|---|---|---:|
| T1001 | C10 | 09:01 | SUCCESS | 500 |
| T1002 | C10 | 09:07 | FAILED | 200 |
| T1003 | C20 | 09:10 | SUCCESS | 750 |

**Grain:** one row per transaction event.

Characteristics:

- Usually insert-oriented and append-only, although corrections may be represented by adjustment or reversal events.
- Captures what happened and when.
- Supports detailed audit, sequence, and behavioral analysis.
- Row count grows with business activity.

Typical questions:

- How much successful payment value occurred?
- Which payment methods fail most often?
- How many transactions did a customer make?
- What happened immediately before a failed payment?

## 3. Periodic snapshot fact table

A periodic snapshot records the state or activity of an entity at a regular, predefined interval.

**Example:** end-of-day account balances.

| account_id | snapshot_date | opening_balance | closing_balance |
|---|---|---:|---:|
| A10 | 2026-11-10 | 1,000 | 1,250 |
| A10 | 2026-11-11 | 1,250 | 900 |
| A20 | 2026-11-10 | 5,000 | 5,300 |

**Grain:** one row per account per day.

Characteristics:

- A row is expected for each entity-period combination, even if no activity occurred, depending on the business definition.
- Useful for trend analysis and state-at-time reporting.
- Often contains additive period activity and semi-additive balance measures.
- A daily snapshot can be derived from transactions, but it answers a different query more efficiently.

Typical questions:

- What was the closing balance on a given date?
- How did active customer counts change day by day?
- What was daily inventory by warehouse and product?

## 4. Accumulated snapshot fact table

An accumulated snapshot follows one process instance from start to finish. It has one row per lifecycle, with columns for important milestones. The row is updated as the process advances.

**Example:** an order lifecycle.

| order_id | placed_date | packed_date | shipped_date | delivered_date | status |
|---|---|---|---|---|---|
| O101 | Nov 1 | Nov 1 | Nov 2 | Nov 4 | Delivered |
| O102 | Nov 2 | Nov 3 | Nov 4 | NULL | In transit |

**Grain:** one row per order lifecycle.

Typical questions:

- How long does packing take?
- What percentage of orders meet the delivery SLA?
- Where are orders currently stuck?
- Which stage contributes most to total cycle time?

See [[accumulated-snapshot-fact-table]] for the complete lifecycle example, update process, SQL, and design trade-offs.

## 5. Side-by-side comparison

| Characteristic | Transaction | Periodic snapshot | Accumulated snapshot |
|---|---|---|---|
| Grain | One row per event | One row per entity per period | One row per process lifecycle |
| Main purpose | Record activity | Record state/activity at intervals | Track milestone progression |
| Typical load | Insert | Insert each period | Insert once, update over lifecycle |
| Time representation | Event timestamp | Snapshot period/date | Multiple milestone dates |
| Example | Payment | Daily account balance | Loan application lifecycle |
| Best for | Event-level analysis | Trends and historical state | Cycle time and SLA analysis |
| Main trade-off | High row volume | Periodic granularity | Requires updates and milestone logic |

## 6. One business process can need multiple fact tables

For order analytics, it is common to need more than one fact table:

```mermaid
flowchart TD
    A["Order placed"] --> B["Order line transaction fact<br/>one row per order line"]
    A --> C["Order lifecycle accumulated snapshot<br/>one row per order"]
    A --> D["Daily fulfilment snapshot<br/>one row per warehouse/product/day"]
    B --> E["What was sold?"]
    C --> F["How long did fulfilment take?"]
    D --> G["What was inventory/fulfilment state each day?"]
```

These tables answer different questions. Do not force every analytical requirement into one giant fact table.

## 7. Common design mistakes

1. **Mixing grains:** placing order-level totals on every order-line row causes duplicated totals after joins.
2. **Treating a snapshot as an event log:** periodic snapshots represent state at a defined time, not necessarily every state transition.
3. **Assuming every measure is additive:** balances and ratios need special aggregation rules.
4. **Using accumulated snapshots as the only audit history:** updates overwrite prior milestone state unless a separate event history is retained.
5. **Choosing a fact type based only on ETL convenience:** choose based on business meaning and required analysis.

## Decision checklist

- Need every event? Use transaction grain.
- Need state at regular intervals? Use periodic snapshot grain.
- Need one record to accumulate milestones through a lifecycle? Use accumulated snapshot grain.
- Need both audit history and current lifecycle progress? Consider a transaction/event fact plus an accumulated snapshot.

**Related:** [[grain-of-a-fact-table]], [[accumulated-snapshot-fact-table]], [[data-modeling-practice-and-engagement-terms]]
