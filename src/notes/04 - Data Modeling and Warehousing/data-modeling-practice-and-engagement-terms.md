---
title: "Data Modeling Practice and Business Vocabulary"
aliases: ["Data Modeling Learning Guide", "Business Metrics and Modeling Terms"]
tags: [data-modeling, business-metrics, practice, dimensional-modeling]
---

# Data Modeling Practice and Business Vocabulary

This guide combines two skills that must grow together:

1. Understand the business language: engagement, churn, conversion, retention, activation, and related terms.
2. Translate business questions into measurable processes, grains, facts, dimensions, and history rules.

The goal is not to memorize jargon. It is to understand what the business is trying to measure and what evidence the data model must preserve.

## Part 1 — Business vocabulary in plain English

### 1. Engagement

**Meaning:** how actively users are interacting with a product or service in ways the business considers meaningful.

Examples:

- Social platform: likes, comments, shares, sessions, meaningful viewing time.
- Streaming service: watch minutes, completed episodes, sessions per week.
- Telecom: calls, data usage, SMS, recharges.
- SaaS: active days, reports created, workflows executed.

Engagement is a family of behavioral measures, not one universal metric. A business must define which actions count and how frequently they are measured.

**Modeling implications:**

- Keep raw activity events at event grain when behavioral detail matters.
- Build daily or weekly user snapshots for repeatable reporting.
- Store event time and relevant dimensions such as channel, device, feature, and geography.
- Avoid storing one opaque `engagement_score` without preserving its components and formula.

### 2. Churn

**Meaning:** a customer stops using, paying for, or maintaining a relationship with a product.

Churn is often a derived business state rather than a directly observed event. A cancellation is an explicit churn event; inactivity-based churn is inferred from a rule.

Examples:

- Telecom: no recharge or usage for a defined period.
- SaaS: subscription cancelled or account not renewed.
- Ecommerce: no purchase for a defined period, if the business defines inactivity as churn.

**Modeling implications:**

- Preserve last activity date, subscription state, cancellation events, and customer lifecycle dates.
- Store the churn definition and effective date.
- Distinguish voluntary cancellation from inactivity-based churn.
- Decide how reactivation or rejoining is represented: a new lifecycle episode or a new state within the existing customer lifecycle.

**Important:** “No activity for 90 days” is a business rule, not a universal definition. It must be agreed with stakeholders.

### 3. Conversion

**Meaning:** a user crosses a business-defined threshold from one stage to another.

Examples:

- Visitor → registered user.
- Registered user → paid subscriber.
- Product viewed → product purchased.
- Free plan → premium plan.

Conversion is a transition between states or funnel steps. To measure it, preserve the relevant stage events, timestamps, identity, and attribution context.

Common measures include:

$$
\text{Conversion Rate} = \frac{\text{Entities that reached target stage}}{\text{Eligible entities in starting stage}}
$$

The denominator must be defined carefully: all visitors, unique visitors, qualified leads, or users who entered a particular cohort are not interchangeable.

### 4. Activation

**Meaning:** the point at which a new user first experiences the product's core value.

A signup is not necessarily activation. A project-management user might be activated only after creating a project and inviting a teammate.

Modeling questions:

- What exact action qualifies as activation?
- Is activation a one-time event or can it happen more than once?
- What is the time window after signup?
- Do we need the first activation timestamp and the sequence of actions before it?

### 5. Retention

**Meaning:** whether users continue to return or remain customers after an initial point.

Common definitions:

- **Classic retention:** percentage of a cohort active on or after a specified age.
- **Rolling retention:** percentage still active at or after a given day.
- **Subscription retention:** percentage of customers whose subscriptions remain active.

Retention is cohort-based. Store cohort entry date, activity dates, and a clearly defined active event.

### 6. Reactivation

**Meaning:** a previously inactive or churned customer becomes active again.

This requires a lifecycle definition. A reactivated customer may start a new lifecycle episode while retaining the same durable customer identity.

### 7. Acquisition

**Meaning:** how a new customer or user is brought into the product.

Typical attributes include acquisition channel, campaign, source, referral, landing page, and first-touch timestamp. Attribution rules determine how credit is assigned when multiple channels influence a conversion.

### 8. Funnel

**Meaning:** an ordered sequence of stages users are expected to pass through.

Example:

```mermaid
flowchart LR
    A["Visit"] --> B["Sign up"] --> C["Activate"] --> D["Subscribe"]
```

A funnel analysis needs clear stage definitions, identity resolution, event timestamps, and rules for ordering and time limits.

### 9. Cohort

**Meaning:** a group of entities sharing a meaningful starting characteristic, commonly the date they joined or first performed an action.

Examples:

- Customers who signed up in the same week.
- Accounts activated in a particular month.
- Users acquired from the same campaign.

Cohorts allow fair comparisons between groups at the same lifecycle age.

### 10. ARPU, ARPPU, LTV, and CAC

| Term | Meaning | Typical calculation idea |
|---|---|---|
| ARPU | Average revenue per user | Revenue / users in defined population |
| ARPPU | Average revenue per paying user | Revenue / paying users |
| LTV | Lifetime value | Expected or observed value over customer lifetime |
| CAC | Customer acquisition cost | Acquisition spend / acquired customers |

These are not self-defining metrics. Always document revenue scope, refunds, time period, user population, currency, and attribution rules.

### 11. GMV and TPV

- **GMV (Gross Merchandise Value):** total value of merchandise/orders transacted through a marketplace, according to its business definition.
- **TPV (Total Payment Volume):** total value of payments processed through a payment platform, according to its inclusion rules.

Do not assume GMV equals revenue or TPV equals recognized revenue. Refunds, failed payments, cancellations, taxes, fees, and payment reversals need explicit treatment.

### 12. SLA

**Meaning:** a service-level agreement defines a target for service performance, such as delivering an order within 48 hours or responding to a support ticket within 4 hours.

Modeling implications:

- Capture start and end timestamps.
- Define business hours, holidays, pause conditions, and exclusions.
- Store the SLA policy version or effective date if targets change.
- Use lifecycle facts for stage durations and SLA compliance.

### 13. Engagement vs retention vs churn

| Concept | Core question | Example measure |
|---|---|---|
| Engagement | How much/how meaningfully are users interacting? | Sessions per active user |
| Retention | Do users continue to return? | Week-4 cohort retention |
| Churn | Have customers stopped or ended the relationship? | Monthly churn rate |
| Conversion | Did users reach a target stage? | Visitor-to-paid conversion |
| Activation | Did a new user experience core value? | Activated within 7 days |

These concepts are related but not interchangeable. A user can be retained but weakly engaged; a user can be highly engaged today and still churn later.

## Part 2 — Translate business questions into data models

### The modeling sequence

```mermaid
flowchart TD
    A["Business story"] --> B["Business questions / metrics"]
    B --> C["Business processes"]
    C --> D["Declare grain"]
    D --> E["Choose fact-table pattern"]
    E --> F["Identify dimensions"]
    F --> G["Define measures and history rules"]
    G --> H["Test edge cases and query examples"]
```

### Step 1 — Start with a business story

Example: a telecom company wants to understand customer churn, recharge behavior, and network usage over time.

Do not jump directly to tables. First ask questions:

- How many customers churned last month?
- How long do customers remain active before churn?
- Does recharge frequency relate to churn?
- What is average data usage before churn?
- Which plan types have the highest retention?
- How many customers reactivate after inactivity?
- Does network quality correlate with reduced usage?

### Step 2 — Identify business processes

A single business domain may contain multiple processes:

| Business process | Example event/measurement | Candidate fact |
|---|---|---|
| Recharge | Customer purchases a recharge | Transaction fact |
| Network usage | Usage measured by day/session | Transaction or periodic snapshot |
| Customer lifecycle | Activation, suspension, churn, reactivation | Accumulated snapshot or event fact |
| Subscription billing | Invoice/payment | Transaction fact |
| Daily customer state | Active plan and usage summary per day | Periodic snapshot |

### Step 3 — Declare grain before dimensions

Examples:

- One row per recharge transaction.
- One row per customer per calendar day.
- One row per customer lifecycle episode.
- One row per network usage session.

Use [[grain-of-a-fact-table]] for a deeper treatment. Do not mix these grains in one fact table merely because they all concern the same customer.

### Step 4 — Choose the fact pattern

| Business question | Likely pattern |
|---|---|
| What recharge events happened? | Transaction fact |
| What was each customer's usage yesterday? | Periodic snapshot |
| How did each customer lifecycle progress? | Accumulated snapshot |
| What status changes occurred and in what order? | Event/transaction fact |

### Step 5 — Add dimensions

Dimensions provide descriptive context around facts.

Typical dimensions:

- Customer
- Product/plan
- Geography
- Date/time
- Channel
- Device
- Network cell/site
- Campaign

Ask whether an attribute changes over time in a way analysts need to preserve. If yes, consider SCD Type 2. If history is not required, Type 1 may be sufficient. If both current and previous values are useful, Type 3 may be appropriate in limited cases.

## Part 3 — Core modeling patterns to recognize

| Pattern | What it solves | Example |
|---|---|---|
| Transaction fact | Individual events | Payment, recharge, click |
| Periodic snapshot | State/activity at regular intervals | Daily account balance |
| Accumulated snapshot | Milestones in a process lifecycle | Claim submitted → approved → paid |
| Factless fact | A relationship or occurrence with no numeric measure | Student attended class |
| Bridge table | Many-to-many relationship | Customer ↔ multiple household members |
| Conformed dimension | Shared dimension across fact tables | Same customer dimension for sales and support |
| Degenerate dimension | Business identifier kept in the fact | Invoice number, order number |
| Hierarchy | Parent-child or level relationships | Geography, organization |
| SCD Type 1 | Overwrite attribute value | Correct spelling |
| SCD Type 2 | Preserve historical versions | Customer address history |
| SCD Type 3 | Keep limited prior value | Current and previous sales region |

## Part 4 — Edge cases that reveal weak models

Test every model against realistic scenarios:

- What if a customer rejoins after churn?
- What if a recharge is reversed?
- What if a plan changes in the middle of a month?
- What if usage is missing for one day?
- What if a transaction arrives late?
- What if a customer has multiple subscriptions?
- What if an order has multiple items?
- What if a claim is reopened?
- What if an event is replayed twice?
- What if a business definition changes?

A good model makes these rules explicit instead of relying on accidental pipeline behavior.

## Part 5 — Practice like DSA

Data modeling intuition comes from repeated decisions, not from drawing many ER diagrams.

### Daily 15–20 minute drill

1. Choose a product you know: a food-delivery app, streaming service, ecommerce platform, or telecom provider.
2. Choose one metric: churn, engagement, conversion, delivery time, or revenue.
3. Write the business definition.
4. Identify the process.
5. State the grain in one sentence.
6. Choose a fact pattern.
7. Name three or four dimensions.
8. Write two edge cases.
9. Explain why you rejected an alternative grain or fact type.

### Reverse-engineering drill

Given an existing warehouse table, ask:

- Why is this table at daily grain?
- Why is this attribute a dimension rather than a fact?
- Why is SCD Type 2 used here but Type 1 elsewhere?
- Why is this a bridge table?
- What happens if I join this fact to another fact?
- Which measures can be safely summed?

### Modeling notebook template

For every case study, record:

| Field | What to write |
|---|---|
| Business goal | Why the model exists |
| Business questions | Decisions and metrics it supports |
| Process | What real-world activity is measured |
| Grain | What one row represents |
| Fact type | Transaction / periodic / accumulated / other |
| Dimensions | Who, what, where, when, how |
| Measures | Additivity and calculation rules |
| History | Type 1/2/3, event history, effective dates |
| Edge cases | Late data, reversals, reactivation, duplicates |
| Alternatives rejected | Why another design was not selected |

After 20–30 well-reviewed exercises, recurring patterns become easier to recognize.

## Part 6 — Signs your modeling intuition is improving

- You ask about grain before discussing metrics.
- You challenge ambiguous business definitions.
- You avoid adding tables without a clear business process.
- You notice when a join can duplicate measures.
- You distinguish event history from current state.
- You design for future questions without making the model needlessly complex.
- You can explain why an alternative design was rejected.

## Further reading in this vault

- [[grain-of-a-fact-table]]
- [[types-of-fact-tables]]
- [[accumulated-snapshot-fact-table]]
- [[026-pyspark-slowly-changing-dimensions]]
- [[019-data-modelling-facts-dimensions-star-snowflake-galaxy-schema-delta-tables]]
- [[056-ual-data-model]]
