---
title: "Grain of a Fact Table"
aliases: ["Fact Table Grain", "Dimensional Grain"]
tags: [data-modeling, dimensional-modeling, fact-tables, fundamentals]
---

# Grain of a Fact Table

> **The grain is the precise business meaning of one row in a fact table.**  
> Write it as: “One row represents exactly one ______.”

Grain is the contract that every row in a fact table must obey. It is decided during design, before choosing measures, dimensions, keys, or ETL logic. It is not inferred from the insert statement, and it is not simply the table's primary key.

## 1. Why grain matters

Imagine a table containing `customer_id`, `order_id`, `product_id`, `quantity`, and `sales_amount`.

If one order contains four products, should the table contain one row or four? Both designs can be valid, but they represent different grains:

- **Order grain:** one row per order.
- **Order-line grain:** one row per product line within an order.

The choice determines which questions can be answered accurately. At order grain, product-level analysis is impossible unless line-level detail is stored elsewhere. At line grain, order totals can be calculated by summing line amounts, provided the measure is additive and the lines represent the full order.

## 2. Grain is a business statement, not a column

A useful grain statement identifies the business event or measurement, its entity, and any relevant time or scope.

| Weak statement | Better grain statement |
|---|---|
| Daily data | One row per customer per calendar day |
| Transaction table | One row per successfully recorded wallet transaction |
| Order table | One row per order line within an order |
| Balance table | One row per account at the end of each business day |
| Claim table | One row per insurance claim lifecycle |

A primary key helps identify rows. Grain explains what those rows mean. A key can enforce grain, but it does not define the business meaning by itself.

## 3. Grain examples across domains

### Example A — Wallet transactions

```sql
wallet_transaction_fact (
    transaction_id,
    sender_id,
    receiver_id,
    transaction_timestamp,
    transaction_status,
    transaction_amount
)
```

**Grain:** one row per wallet transaction event.

This supports transaction count, successful transaction value, payment failure rate, sender/receiver analysis, and event-level fraud analysis.

It should not contain one row per customer per day with a daily total. That would be a different grain and belongs in a separate aggregate or snapshot fact.

### Example B — Daily account balance

```sql
account_balance_daily_fact (
    account_id,
    snapshot_date,
    opening_balance,
    closing_balance
)
```

**Grain:** one row per account per snapshot date.

The same account appears on many dates. `closing_balance` is a semi-additive measure: it can be summed across accounts for one date in some contexts, but summing the same account's closing balance across dates usually has no useful meaning.

### Example C — Sales line items

```sql
sales_line_fact (
    order_id,
    order_line_number,
    customer_key,
    product_key,
    store_key,
    order_date_key,
    quantity,
    gross_amount,
    discount_amount,
    net_amount
)
```

**Grain:** one row per product line on an order.

A composite identifier such as `(order_id, order_line_number)` may uniquely identify the row. `order_id` alone does not, because an order can have multiple lines.

### Example D — Order header

```sql
order_fact (
    order_id,
    customer_key,
    order_date_key,
    order_total,
    shipping_fee
)
```

**Grain:** one row per order.

This is suitable for order-level measures. Joining this table directly to multiple order lines and then summing `order_total` will duplicate the order total. That is a classic fan-out/double-counting problem.

### Example E — Telecom call detail

**Grain:** one row per call event.

Measures can include call duration, billed amount, and data volume. Monthly minutes are derived by aggregation; they should not be mixed into the same atomic call rows as if they were call-level measures.

## 4. How to discover grain when inspecting an existing table

Use several clues together. No single clue is conclusive.

1. **Ask the business meaning:** what real-world event or measurement does a row represent?
2. **Inspect candidate keys:** which column or combination should be unique?
3. **Look for repeated identifiers:** if `order_id` repeats with different products, the grain is probably below order level.
4. **Inspect timestamp precision:** event timestamps often indicate event grain; dates may indicate daily snapshots, but this is only a clue.
5. **Inspect measures:** event amount, quantity, and duration suggest transaction detail; end-of-day balance suggests a periodic snapshot.
6. **Check insertion/update behavior:** append-only event rows and updated lifecycle rows often indicate different fact-table patterns.
7. **Test real records:** group by candidate grain columns and look for duplicates or conflicting values.

Example diagnostic:

```sql
SELECT
    order_id,
    COUNT(*) AS row_count
FROM sales_line_fact
GROUP BY order_id
HAVING COUNT(*) > 1;
```

Repeated `order_id` values are expected at order-line grain. They would violate a one-row-per-order design.

## 5. Does grain depend on table behavior or insertion logic?

**Grain is a design decision. Ingestion logic must preserve it.**

Suppose the declared grain is “one row per transaction event.” If a pipeline accidentally inserts one aggregated row per customer per day, the grain has not silently changed. The pipeline has violated the table's contract.

| Design intent | Incorrect ingestion behavior | Consequence |
|---|---|---|
| One row per transaction | Insert one daily customer total | Transaction detail is lost |
| One row per customer per day | Insert multiple rows for the same customer/date | Duplicate daily snapshots |
| One row per order line | Insert one row per order | Product-level detail disappears |
| One row per claim lifecycle | Insert a new row for every milestone | Table behaves like an event log instead |

A table can be designed as an append-only event fact, an updated accumulated snapshot, or a periodic snapshot. The load pattern should follow that design.

## 6. Grain controls which facts are valid

A measure must make sense at the grain of the row.

| Declared grain | Appropriate measures | Usually inappropriate in that same row |
|---|---|---|
| Transaction event | transaction amount, fee, quantity | monthly total, running balance |
| Customer-day | daily usage, daily session count | individual transaction amount |
| Account-day snapshot | opening/closing balance | lifetime transaction count without clear definition |
| Order line | line quantity, line discount, line net amount | full order total repeated on every line |
| Claim lifecycle | total claim amount, milestone dates, elapsed durations | one row per individual claim status-change event |

This is closely related to **additivity**:

- **Additive:** can be summed across all relevant dimensions, e.g. sales amount.
- **Semi-additive:** can be summed across some dimensions but not time, e.g. account balance.
- **Non-additive:** should not be summed directly, e.g. ratios, percentages, average rates.

## 7. Atomic versus aggregated grain

Atomic facts preserve the lowest useful business detail. Aggregated facts summarize multiple atomic events.

```mermaid
flowchart TD
    A["Atomic wallet transactions<br/>one row per transaction"] --> B["Daily customer summary<br/>one row per customer per day"]
    B --> C["Monthly customer summary<br/>one row per customer per month"]
    A --> D["Fraud / sequence analysis"]
    B --> E["Daily engagement / activity"]
    C --> F["Monthly trend reporting"]
```

You can aggregate detailed data upward. You generally cannot reconstruct the original event-level detail from a summary. This is why atomic facts are valuable when storage and processing costs permit.

## 8. A repeatable grain-design checklist

Before creating a fact table, answer:

- What business process am I measuring?
- What does one row represent, in one precise sentence?
- Is the row an event, a periodic measurement, or a process lifecycle?
- What columns uniquely identify one row at that grain?
- Can two rows exist for the same customer, order, or date? Under what conditions?
- Which measures are valid at this grain?
- Are measures additive, semi-additive, or non-additive?
- What happens on corrections, reversals, late-arriving data, and duplicates?
- Which questions become impossible if I aggregate further?

## 9. A practical modeling exercise

A wallet platform needs TPV, customer activity, and churn analysis.

Recommended starting point:

| Table | Grain | Why |
|---|---|---|
| `wallet_transaction_fact` | One row per transaction event | Preserves payment detail and supports TPV |
| `customer_daily_activity_fact` | One row per customer per day | Supports daily active customer and usage analysis |
| `customer_lifecycle_fact` | One row per customer lifecycle episode, if lifecycle tracking is required | Captures activation, suspension, churn and reactivation milestones |

TPV can be calculated from successful transaction events:

```sql
SELECT SUM(transaction_amount) AS tpv
FROM wallet_transaction_fact
WHERE transaction_status = 'SUCCESS';
```

Churn is not simply a transaction row. It is usually a business-defined state derived from inactivity, cancellation, or another lifecycle rule. Keep the raw activity evidence and the churn definition explicit.

## Key takeaway

Grain is the meaning of one row. Decide it before designing the rest of the fact table, document it in plain language, and make every ETL operation preserve it.

**Related:** [[types-of-fact-tables]], [[accumulated-snapshot-fact-table]], [[data-modeling-practice-and-engagement-terms]], [[026-pyspark-slowly-changing-dimensions]]
