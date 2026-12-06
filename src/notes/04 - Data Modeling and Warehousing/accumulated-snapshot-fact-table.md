---
title: "Accumulated Snapshot Fact Table"
aliases: ["Accumulating Snapshot Fact"]
tags: [data-modeling, dimensional-modeling, fact-tables, lifecycle]
---

# Accumulated Snapshot Fact Table

An **accumulated snapshot fact table** represents the lifecycle of a business process in one row. As the process reaches important milestones, the same row is updated with milestone dates, status, and duration-related measures.

Think of it as a progress card for each order, claim, application, or shipment.

## 1. The business problem it solves

Consider an order moving through:

```mermaid
flowchart LR
    A["Placed"] --> B["Packed"] --> C["Shipped"] --> D["Delivered"]
```

The business wants to know:

- How long does each stage take?
- Which stage causes delays?
- How many orders are waiting to be packed?
- What percentage are delivered within the SLA?
- How does delivery performance vary by region or carrier?

An event log can answer these questions, but every report must reconstruct the lifecycle from multiple events. An accumulated snapshot stores the milestone state together in one row, making lifecycle analysis straightforward.

## 2. Grain

**One row per order lifecycle.**

The row is created when the order is first placed. The same row is updated when the order is packed, shipped, and delivered.

## 3. Example table

| order_id | customer_key | order_date | packed_date | shipped_date | delivered_date | order_amount | status     |
| -------- | ------------ | ---------- | ----------- | ------------ | -------------- | -----------: | ---------- |
| O100     | C21          | Nov 1      | Nov 1       | Nov 2        | Nov 4          |        1,500 | Delivered  |
| O101     | C22          | Nov 2      | Nov 3       | Nov 4        | NULL           |          900 | In transit |
| O102     | C23          | Nov 3      | NULL        | NULL         | NULL           |          700 | Placed     |

The `NULL` milestone date means that the process has not yet reached that stage. It does not mean the date is unknown if the milestone has not happened.

## 4. How the row evolves

Suppose order `O103` is placed on November 5.

**At order placement:**

| order_id | order_date | packed_date | shipped_date | delivered_date | status |
|---|---|---|---|---|---|
| O103 | Nov 5 | NULL | NULL | NULL | Placed |

**When packed:**

| order_id | order_date | packed_date | shipped_date | delivered_date | status |
|---|---|---|---|---|---|
| O103 | Nov 5 | Nov 5 | NULL | NULL | Packed |

**When shipped:**

| order_id | order_date | packed_date | shipped_date | delivered_date | status |
|---|---|---|---|---|---|
| O103 | Nov 5 | Nov 5 | Nov 6 | NULL | Shipped |

**When delivered:**

| order_id | order_date | packed_date | shipped_date | delivered_date | status |
|---|---|---|---|---|---|
| O103 | Nov 5 | Nov 5 | Nov 6 | Nov 8 | Delivered |

The row is progressively filled in. The process does not create a new lifecycle row for every milestone.

## 5. Example schema

```sql
CREATE TABLE order_lifecycle_fact (
    order_id             VARCHAR(30) PRIMARY KEY,
    customer_key         BIGINT NOT NULL,
    restaurant_key       BIGINT,
    delivery_partner_key BIGINT,
    order_date           DATE NOT NULL,
    packed_date          DATE,
    shipped_date         DATE,
    delivered_date       DATE,
    cancelled_date       DATE,
    order_amount         DECIMAL(12,2),
    packing_minutes      INTEGER,
    shipping_minutes     INTEGER,
    total_delivery_minutes INTEGER,
    current_status       VARCHAR(30),
    last_updated_at      TIMESTAMP
);
```

The exact columns depend on the process. A process with branching outcomes—such as approved **or** rejected—needs milestone columns and status rules that reflect those branches. Do not assume every process follows one straight line.

## 6. ETL / ELT update pattern

The pipeline typically does the following:

1. Receive a new order-created event.
2. Insert the lifecycle row with the initial milestone populated.
3. Receive later milestone events.
4. Match each event to the process identifier (`order_id`).
5. Update only the milestone fields associated with that event.
6. Recalculate durations and current status.
7. Make the update idempotent so replaying the same event does not corrupt the row.

```mermaid
flowchart TD
    A["Order / fulfilment events"] --> B["Validate and deduplicate"]
    B --> C["Identify order_id"]
    C --> D{"Lifecycle row exists?"}
    D -->|"No, first event"| E["Insert initial lifecycle row"]
    D -->|"Yes, later milestone"| F["Update relevant milestone columns"]
    E --> G["Recalculate status and durations"]
    F --> G
    G --> H["Publish lifecycle fact"]
```

Example update:

```sql
UPDATE order_lifecycle_fact
SET
    shipped_date = :event_date,
    current_status = 'SHIPPED',
    last_updated_at = CURRENT_TIMESTAMP
WHERE order_id = :order_id
  AND shipped_date IS NULL;
```

The condition helps avoid overwriting a previously populated milestone with a duplicate event. Production pipelines also need explicit handling for corrections, out-of-order events, and legitimate reprocessing.

## 7. Duration calculations

```sql
SELECT
    order_id,
    DATEDIFF(day, order_date, packed_date) AS days_to_pack,
    DATEDIFF(day, packed_date, shipped_date) AS days_to_ship,
    DATEDIFF(day, shipped_date, delivered_date) AS days_in_transit,
    DATEDIFF(day, order_date, delivered_date) AS total_cycle_days
FROM order_lifecycle_fact
WHERE delivered_date IS NOT NULL;
```

Date-difference function syntax varies by database. For accurate SLA calculations, decide whether the business means calendar time, business hours, or working days.

## 8. Accumulated snapshot versus transaction fact

A transaction/event fact stores each event separately. An accumulated snapshot stores the current milestone state of the lifecycle.

| Dimension | Accumulated snapshot | Transaction/event fact |
|---|---|---|
| Grain | One row per order/claim lifecycle | One row per lifecycle event |
| Row behavior | Update existing row | Append new event |
| History | Current accumulated milestone state | Full sequence of events |
| Main strength | Easy status and duration reporting | Audit trail and event analysis |
| Main risk | Updates can obscure prior corrections | Requires event reconstruction for current state |

For a claims process, the event fact might contain:

| claim_id | event_type | event_date | actor | details |
|---|---|---|---|---|
| CL123 | Claim Submitted | Jun 1 | Customer | Portal |
| CL123 | Review Started | Jun 2 | Agent | Queue A |
| CL123 | Documents Requested | Jun 3 | Agent | Proof required |
| CL123 | Documents Received | Jun 4 | Customer | Uploaded |
| CL123 | Claim Approved | Jun 5 | System | Approved |
| CL123 | Payment Processed | Jun 6 | System | NEFT reference |

The accumulated snapshot for `CL123` would hold milestone dates and the current outcome in one row.

## 9. Accumulated snapshot versus SCD Type 2

These solve different problems.

| Question | SCD Type 2 | Accumulated snapshot |
|---|---|---|
| What changes are tracked? | Historical versions of dimension attributes | Milestones in a process lifecycle |
| Typical table | Customer dimension | Order/claim fact |
| New row or update? | New version row | Usually update same lifecycle row |
| Example | Customer changes city | Claim moves from submitted to approved |

A customer changing address is an attribute-history problem. An order being shipped is a process-progress problem.

## 10. Why is it called a snapshot?

A snapshot is a representation of the state of something at a point in its lifecycle or at a defined time. An accumulated snapshot is built up as milestones occur. It is not necessarily a frozen daily copy; it is a single lifecycle record whose milestone columns accumulate over time.

## 11. Design cautions

- **Late or out-of-order events:** a `delivered` event may arrive before a delayed `shipped` event. Preserve event timestamps and define update rules.
- **Corrections:** do not blindly overwrite milestone dates. Keep correction metadata or retain the source event history.
- **Reopened processes:** decide whether reopening starts a new lifecycle episode or updates the existing one.
- **Multiple attempts:** if an order can have multiple delivery attempts, a single `delivery_attempt_date` column is insufficient. Keep attempts in a child event/detail fact.
- **Auditability:** retain the raw event stream or transaction fact when a complete history is required.
- **Idempotency:** replaying the same event should not create duplicate lifecycle rows or incorrect durations.
- **Branching outcomes:** approved/rejected, delivered/returned, or completed/cancelled paths require explicit milestone definitions.

## 12. When to use it

Use an accumulated snapshot when:

- The process has a reasonably predictable set of milestones.
- The business frequently asks about current stage, elapsed time, and stage-to-stage duration.
- One row per process instance is a useful reporting structure.

Do not use it as the only structure when the process has unbounded repeated events or when a detailed audit trail is essential.

**Related:** [[grain-of-a-fact-table]], [[types-of-fact-tables]], [[data-modeling-practice-and-engagement-terms]], [[026-pyspark-slowly-changing-dimensions]]


## 13. Worked example: insurance claim processing

A claim may pass through:

```mermaid
flowchart LR
    A["Submitted"] --> B["Reviewed"]
    B --> C["Documents requested"]
    C --> D["Documents received"]
    D --> E{"Decision"}
    E -->|"Approved"| F["Payment processed"]
    E -->|"Rejected"| G["Closed - rejected"]
```

A lifecycle fact can store one row per claim:

| claim_id | submitted_date | reviewed_date | documents_requested_date | documents_received_date | decision_date | payment_date | outcome |
|---|---|---|---|---|---|---|---|
| CL123 | Jun 1 | Jun 2 | Jun 3 | Jun 4 | Jun 5 | Jun 6 | Approved |
| CL124 | Jun 2 | Jun 4 | NULL | NULL | Jun 7 | NULL | Rejected |

A separate claim-event fact can preserve every action, including repeated document requests, reassignment, review comments, and correction events. The accumulated snapshot is the convenient lifecycle summary; the event fact is the detailed audit trail.

Useful metrics include:
- Submission-to-first-review duration.
- Time waiting for customer documents.
- Review duration after all documents are received.
- Total claim resolution time.
- Approval/rejection rate.
- Payment processing time after approval.

Avoid calculating a duration when one of its milestone timestamps is still NULL. Decide whether paused periods (for example, waiting for customer documents) count toward the SLA.

