---
title: "Applied Data Modeling Case Studies — Telecom, Food Delivery, and Fintech"
aliases: ["Data Modeling Case Studies", "Modeling Practice Cases"]
tags: [data-modeling, case-study, telecom, fintech, ecommerce]
---

# Applied Data Modeling Case Studies — Telecom, Food Delivery, and Fintech

These worked cases turn business scenarios into modeling decisions. The emphasis is on business process, grain, fact type, dimensions, time, and edge cases.

## 1. Telecom: engagement, recharge, usage, and churn

### Business goal

A prepaid telecom company wants to understand:

- Customer engagement and usage patterns.
- Recharge frequency and value.
- Churn and reactivation.
- Changes in usage before churn.
- Plan and geography differences.

### Raw source events

| Source | Example attributes | What it records |
|---|---|---|
| Recharge events | customer_id, recharge_amount, recharge_datetime | A recharge transaction |
| Usage events | customer_id, usage_type, usage_units, event_time | A call, data, or SMS usage event |
| Customer lifecycle | customer_id, activation_date, suspension_date, churn_date | Lifecycle milestones |
| Plan history | customer_id, plan_id, effective_from, effective_to | Which plan applied over time |

### Recommended starting facts

| Fact table | Grain | Type | Main use |
|---|---|---|---|
| `fact_recharge` | One row per recharge transaction | Transaction | Recharge count, recharge value, frequency |
| `fact_usage_event` | One row per usage event | Transaction | Behavioral analysis and detailed usage |
| `fact_customer_daily_usage` | One row per customer per calendar day | Periodic snapshot | DAU-like activity, daily usage trends |
| `fact_customer_lifecycle` | One row per customer lifecycle episode | Accumulated snapshot | Activation, inactivity, churn, reactivation |

A customer can have multiple lifecycle episodes if the business treats rejoining after churn as a new episode. Keep the durable `customer_id` separate from a `lifecycle_episode_id`.

### Why use both event and daily facts?

Event facts preserve detail. Daily snapshots make repeated daily reporting simpler and can provide a consistent row for a customer-day even when there was no usage, if that is the required design.

Do not confuse “no usage event arrived” with “the customer definitely had zero usage”. Missing source data and true zero activity are different states.

### Churn as a time-based rule

Suppose the business defines prepaid churn as no qualifying recharge or usage for 60 consecutive days. This is a policy definition, not a universal truth.

A conceptual derivation:

```sql
WITH last_activity AS (
    SELECT
        customer_id,
        MAX(activity_date) AS last_activity_date
    FROM (
        SELECT customer_id, CAST(recharge_datetime AS DATE) AS activity_date
        FROM fact_recharge
        UNION ALL
        SELECT customer_id, CAST(event_time AS DATE) AS activity_date
        FROM fact_usage_event
    ) a
    GROUP BY customer_id
)
SELECT
    customer_id,
    last_activity_date,
    CASE
        WHEN last_activity_date < CURRENT_DATE - INTERVAL '60' DAY
        THEN 'CHURNED'
        ELSE 'ACTIVE'
    END AS derived_status
FROM last_activity;
```

Date syntax varies by database. Production logic must also handle customers with no activity ever, reactivation, backdated events, exclusions, and the exact inclusive/exclusive threshold.

### Usage before churn: relative windows

The business question “How did usage change before churn?” means: for each customer who churned, compare their activity in the days or weeks leading up to that customer's churn date.

This is a **customer-relative window**, not a single fixed calendar month.

For example:

| Customer | Churn date | Relative period | Usage |
|---|---|---|---:|
| C1 | Sep 30 | 30–22 days before churn | 420 MB |
| C1 | Sep 30 | 21–15 days before churn | 300 MB |
| C1 | Sep 30 | 14–8 days before churn | 180 MB |
| C1 | Sep 30 | 7–1 days before churn | 40 MB |
| C2 | Oct 20 | 30–22 days before churn | 600 MB |
| C2 | Oct 20 | 21–15 days before churn | 590 MB |

The windows are anchored to each customer's own churn date. This reveals behavioral decline even when customers churn on different calendar dates.

Conceptual SQL using a daily snapshot:

```sql
SELECT
    l.customer_id,
    l.churn_date,
    u.usage_date,
    DATEDIFF(day, u.usage_date, l.churn_date) AS days_before_churn,
    u.total_usage_mb
FROM fact_customer_lifecycle l
JOIN fact_customer_daily_usage u
  ON u.customer_id = l.customer_id
 AND u.usage_date < l.churn_date
 AND u.usage_date >= l.churn_date - INTERVAL '30' DAY
WHERE l.churn_date IS NOT NULL;
```

A subsequent aggregation can bucket `days_before_churn` into weekly ranges. The exact date function varies by SQL engine.

### Why not store `usage_before_churn` as one permanent column?

Because it hides the definition and destroys flexibility:

- Was usage measured over 7, 30, or 90 days?
- Was it voice, data, SMS, or all usage?
- What happens if the churn definition changes?
- What happens if a customer reactivates?
- Can analysts compare daily trends or only one precomputed number?

Preserve atomic usage and daily usage. Derive the relative window for the question being asked. Persist a derived feature only when it has a stable definition, clear refresh policy, and known consumers.

## 2. Food delivery: order, item, payment, and delivery

### Business scenario

A customer browses restaurants, adds multiple menu items to a cart, places an order, applies a coupon, pays, receives a delivery partner assignment, and eventually receives or cancels the order.

Restaurants can change menu prices. A customer can place many orders. One order can contain multiple items.

### Identify separate business processes

| Process | Suggested fact | Grain |
|---|---|---|
| Order line purchase | `fact_order_line` | One row per item line within an order |
| Order lifecycle | `fact_order_lifecycle` | One row per order lifecycle |
| Payment attempt | `fact_payment_attempt` | One row per payment attempt |
| Delivery assignment/attempt | `fact_delivery_event` | One row per delivery event or attempt |
| Customer daily activity | `fact_customer_daily_activity` | One row per customer per day |

### Why order-line grain matters

An order may contain 3 items. A line-level fact stores 3 rows. This supports product-level sales, quantity, discounts, and restaurant menu analysis.

Do not repeat the full order total on each line and then sum it. That multiplies the order value by the number of lines.

### Important dimensions and history

- `dim_customer`: customer profile; SCD Type 2 if historical profile attributes must be analyzed as they were at order time.
- `dim_restaurant`: restaurant attributes and geography.
- `dim_menu_item`: item description and category.
- `dim_date` / `dim_time`: event and reporting dates.
- `dim_delivery_partner`: partner attributes.
- `dim_coupon`: promotion terms and validity.
- `dim_payment_method`: payment instrument category.

If menu price changes over time, preserve the actual charged price on the order line. A historical dimension or price-history table may also be needed, but a report must not join an old order to today's current menu price and assume that was the charged price.

### Lifecycle milestones

An accumulated snapshot can store `placed_at`, `accepted_at`, `prepared_at`, `picked_up_at`, `delivered_at`, and cancellation information. Keep repeated delivery attempts in a separate child/event fact rather than forcing many attempts into a single milestone column.

## 3. Fintech wallet: transactions, cashback, logins, and churn

### Business requirements

A wallet provider wants to analyze:

- Total payment volume (TPV).
- Customer activity and login frequency.
- Cashback effectiveness.
- Customer churn.
- Fraud patterns and reversals.

### Suggested facts

| Fact | Grain | Why |
|---|---|---|
| `fact_wallet_transaction` | One row per financial transaction event | Transaction-level TPV and behavior |
| `fact_transaction_status_event` | One row per transaction status transition | Pending → success → refunded audit trail |
| `fact_cashback_event` | One row per cashback award/redemption event | Cashback activity and campaign analysis |
| `fact_login_event` | One row per login event/session | Login frequency and device behavior |
| `fact_customer_lifecycle` | One row per customer lifecycle episode | Churn and reactivation state |

A factless fact can be appropriate for recording an occurrence with no numeric measure, such as “customer was eligible for an offer” or “customer attended an event”. If cashback has an amount, it is not purely factless; the cashback amount is a measure.

### Transaction status is not always a single static attribute

A transaction can move through states:

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> SUCCESS
    PENDING --> FAILED
    SUCCESS --> REFUNDED
    SUCCESS --> PARTIALLY_REFUNDED
```

The current transaction row can expose the latest status, but the status-event fact preserves the transition history.

### TPV needs a formal definition

Do not calculate TPV by blindly summing all rows with a current status of `SUCCESS` if a transaction can later be refunded or reversed.

Define:
- Whether TPV counts successful gross payment value.
- Whether refunds reduce net payment volume or are reported separately.
- How partial refunds are represented.
- How duplicate/retried payment attempts are deduplicated.
- Which timestamp determines the reporting period.
- Whether internal transfers, reversals, or test transactions are excluded.

A robust model preserves transaction amount, transaction group/attempt identifiers, status events, and reversal/refund events. Then the business can calculate gross successful volume, refunds, and net volume separately.

### Cashback effectiveness

To calculate effectiveness, the model may need both eligibility and redemption:

- `fact_offer_eligibility`: one row per customer-offer eligibility instance.
- `fact_cashback_event`: one row per award or redemption event.

Separating eligibility from redemption lets analysts calculate the conversion rate from eligible customers to redeemers. If only redeemed cashback is recorded, the denominator is missing.

### Customer history

Customer address or device changes may need SCD Type 2 when historical analysis requires the value that was valid at the time of a transaction. Device activity itself belongs in event facts; a customer's changing preferred device is a different attribute-history question.

## 4. Factless facts, bridges, and “nothing happened”

### Factless fact

A factless fact records that a relationship or event occurred even when there is no numeric measure.

Examples:

- Student attended a class.
- Customer was eligible for an offer.
- Employee was assigned to a project.
- User viewed a page.

It can answer counts and existence questions. It cannot by itself explain an amount or duration unless related measures exist elsewhere.

### Bridge table

A bridge table resolves a many-to-many relationship.

Example: one customer can belong to multiple household groups, and one household can contain multiple customers.

```mermaid
erDiagram
    CUSTOMER ||--o{ CUSTOMER_HOUSEHOLD_BRIDGE : maps
    HOUSEHOLD ||--o{ CUSTOMER_HOUSEHOLD_BRIDGE : maps
    CUSTOMER {
      string customer_id
    }
    HOUSEHOLD {
      string household_id
    }
    CUSTOMER_HOUSEHOLD_BRIDGE {
      string customer_id
      string household_id
      date effective_from
      date effective_to
    }
```

Effective dates may be necessary when membership changes over time. A bridge join can multiply fact rows; use allocation weights or distinct counting rules where appropriate.

## 5. Grain stress-testing checklist

A table can look plausible but contain hidden grain violations. Test it:

- Can the supposed unique grain occur twice?
- Does one measure repeat after a one-to-many join?
- Are multiple business processes mixed in one row?
- Does a status column represent current state while the table claims to preserve history?
- Can a customer have more than one lifecycle episode?
- Can an event be reversed, retried, or replayed?
- Are missing records distinguishable from true zero activity?
- Are dimensions historically accurate for the fact date?

## 6. Senior-level modeling interview approach

Before designing tables, clarify:

1. What decisions and metrics must the model support?
2. Is the system batch, streaming, or hybrid? Which use cases need immediate decisions?
3. What are the exact definitions of active, churned, successful, refunded, and converted?
4. What are the expected grains and reporting time windows?
5. What source events exist, and can they arrive late or be duplicated?
6. Which attributes need historical tracking?
7. Are reversals, retries, reactivation, or multiple lifecycle episodes possible?
8. What volume, latency, retention, and audit constraints apply?

Then present each fact with its name, grain, type, measures, dimensions, and edge-case handling. Explain trade-offs rather than only listing table names.

**Related:** [[grain-of-a-fact-table]], [[types-of-fact-tables]], [[accumulated-snapshot-fact-table]], [[data-modeling-practice-and-engagement-terms]], [[026-pyspark-slowly-changing-dimensions]]


## 7. Grain does not mean “the only entity key allowed in the fact”

A transaction fact can contain `customer_id` (or preferably a customer dimension key) even when its grain is one transaction. Grain says what one row represents; foreign keys identify the entities and context associated with that row.

Example:

```sql
fact_login_session (
    session_id,
    customer_key,
    device_key,
    session_start_time,
    session_end_time
)
```

**Grain:** one row per login session.

`customer_key` belongs in the fact because each session is associated with a customer. It does not change the grain to “one row per customer”. A customer can have many sessions.

The mistake is not including a customer key. The mistake is describing the grain as “one row per customer” when multiple sessions per customer are expected.

## 8. Modeling eligibility and redemption separately

Suppose a campaign offers cashback to eligible customers. If the warehouse stores only successful cashback redemptions, it cannot calculate the redemption rate correctly because it has no denominator.

Use separate processes:

| Fact | Grain | What it records |
|---|---|---|
| `fact_offer_eligibility` | One row per customer-offer eligibility instance | Who could use the offer |
| `fact_cashback_redemption` | One row per cashback redemption event | Who actually redeemed and how much |

Then:

$$
\text{Redemption Rate} =
\frac{\text{Eligible instances that redeemed}}
{\text{Eligible instances}}
$$

The numerator and denominator must use the same eligibility population and time rules. A customer may be eligible for multiple offers, so customer-level distinct counts alone may not be the correct unit.

## 9. “Nothing happened” is a modeling question

Some business questions concern the absence of an event:

- Which eligible customers did not redeem an offer?
- Which customers did not recharge for 60 days?
- Which orders were not delivered within the SLA?
- Which students were enrolled but did not attend?

Absence is not always represented by a row. To identify it, the model needs a defined population of eligible entities and a time boundary, then compares that population with observed events.

This is why eligibility facts, periodic snapshots, lifecycle milestones, and date dimensions are important. A missing event row alone cannot tell you whether an entity was inactive, ineligible, or missing from ingestion.

