---
type: study-guide
area: Data Modeling
topic: Relational Data Modeling Foundations
tags:
  - data-engineering/data-modeling
  - relational-modeling
  - erd
  - normalization
---

# Relational Data Modeling Foundations

> This note is the study roadmap for the supplied 61-page *Data Modeling — A Practical Guide*. The complete PDF is preserved as `Data_Modeling_Complete_Guide.pdf` in the original-source attachments.

## Where this fits in the learning path

The existing Data Modeling section focuses strongly on analytical dimensional modeling: facts, dimensions, grain, snapshots, and warehouse case studies. This guide adds the foundation underneath it: relational design, ER diagrams, keys, cardinality, normalization, denormalization, and graph modeling.

A useful mental separation:

- **Relational / operational modeling** asks how to represent entities and relationships correctly for applications and transactions.
- **Dimensional / analytical modeling** asks how to represent business processes so questions can be answered reliably and efficiently.
- **Graph modeling** makes relationships and traversal first-class when connections are the primary thing being queried.

These approaches are related, but they optimize for different workloads.

## Chapter map

| Chapter | Subject | What to learn |
|---|---|---|
| 1 | What data modeling is | Model as a blueprint: entities, attributes, relationships, constraints |
| 2 | Entities, attributes, keys | Distinguish entity types, row instances, columns, candidate keys, and identifiers |
| 3 | Relationships and cardinality | One-to-one, one-to-many, many-to-many, optionality and participation |
| 4 | ER diagrams | Read entities, attributes, relationship lines, and cardinality notation |
| 5 | Levels of data models | Conceptual, logical, and physical models answer different design questions |
| 6 | Worked ER example | Translate business rules into entities and relationships |
| 7 | Normalization | Understand 1NF through 5NF as ways to reduce update anomalies |
| 8 | Denormalization | Deliberately duplicate or precompute data for performance, with consistency costs |
| 9 | Dimensional modeling | Star and snowflake schemas for analytical workloads |
| 10 | Facts and dimensions | Grain, measures, dimensions, surrogate keys, and fact-table behavior |
| 11 | Graph modeling | Nodes, edges, properties, and traversal-oriented design |
| 12 | Case studies | Apply modeling choices to telecom, delivery, fraud, and clickstream domains |
| 13 | Choosing a model | Select a model based on access patterns and business requirements |
| 14 | Common mistakes | Avoid ambiguous grain, uncontrolled duplication, and unclear relationships |
| 15 | Quick reference | Consolidate vocabulary and design checks |

## The three levels of a data model

| Level | Main question | Typical content |
|---|---|---|
| Conceptual | What business things and relationships matter? | Entity names and high-level relationships |
| Logical | What attributes, keys, cardinalities, and rules define the model? | Detailed entities, attributes, candidate keys, relationships |
| Physical | How will this be implemented in a particular database? | Tables, column types, indexes, partitions, constraints |

Do not start with physical details before the business meaning is clear. A physical table design is an implementation of a logical model, not a substitute for it.

## Relationships and cardinality

Cardinality describes how many instances on one side can relate to instances on the other side.

- **One-to-one (1:1):** one person has one passport record, subject to the business rules.
- **One-to-many (1:N):** one customer can place many orders; each order belongs to one customer.
- **Many-to-many (M:N):** an order can contain many products and a product can appear in many orders.

A relational database typically implements M:N using an associative/bridge table:

```sql
CREATE TABLE order_line (
    order_id   BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity   INTEGER NOT NULL,
    unit_price DECIMAL(12, 2) NOT NULL,
    PRIMARY KEY (order_id, product_id)
);
```

The composite key expresses one row per product line per order only if the business guarantees that a product appears at most once in an order. If repeated lines are valid, include a line number or line identifier.

## Normalization: what problem is it solving?

Normalization organizes facts so each fact is stored in an appropriate place and dependencies are represented consistently. Its practical purpose is to prevent anomalies.

- **Update anomaly:** the same customer address is copied into many order rows; changing it requires updating every copy.
- **Insert anomaly:** a product cannot be stored until someone creates an order for it.
- **Delete anomaly:** deleting the last order accidentally removes the only stored copy of product information.

A compact intuition for the common normal forms:

| Normal form | Core idea | Practical question |
|---|---|---|
| 1NF | Each cell holds one value from the column's domain; no repeating groups | Am I storing lists or repeating columns inside a row? |
| 2NF | Non-key attributes depend on the whole candidate key, not just part of a composite key | Does a column depend on only one component of a composite key? |
| 3NF | Non-key attributes do not depend transitively on a key through another non-key attribute | Am I storing a fact about another entity in this table? |
| BCNF | Every determinant is a candidate key | Is a non-key determinant creating a dependency anomaly? |
| 4NF | Independent multivalued facts are separated | Are two independent one-to-many facts being combined and multiplied? |
| 5NF | Join dependencies are decomposed without losing information | Is a complex relationship being represented by smaller lossless relationships? |

Do not memorize normal forms as labels only. Work through the dependencies and ask which insert, update, or delete anomaly the decomposition prevents.

## Denormalization is a trade-off, not a failure

Denormalization intentionally duplicates or precomputes information to make common reads cheaper. Examples include:

- Storing an order total alongside order lines.
- Maintaining a daily aggregate table for dashboards.
- Duplicating selected dimension attributes into a reporting table.
- Building materialized views or summary tables.

The trade-off is read performance and simpler queries versus extra storage, more complex writes, and a need to keep duplicated values consistent.

## Connect operational modeling to dimensional modeling

A normalized operational model may contain `customer`, `order_header`, `order_line`, and `product`. An analytical model may transform those records into a star schema:

- `fact_sales` at one row per order line.
- `dim_customer`, `dim_product`, `dim_date`, and `dim_store`.
- Measures such as quantity and extended sales amount.

The dimensional design must state its grain before selecting dimensions and measures. Continue with:

1. [[grain-of-a-fact-table]]
2. [[types-of-fact-tables]]
3. [[accumulated-snapshot-fact-table]]
4. [[applied-data-modeling-case-studies]]

## Design review checklist

- Have the entities been derived from business concepts rather than screen layouts?
- Are attributes atomic and assigned to the entity they describe?
- Are primary and candidate keys explicit?
- Are relationship cardinality and optionality documented?
- Are M:N relationships represented intentionally?
- Have normalization anomalies been considered?
- If denormalizing, is the performance reason explicit and is consistency maintained?
- Does the physical design reflect the actual workload?

## Source

- Full reference: `[[Data_Modeling_Complete_Guide.pdf]]`
- Original grain discussion supplied with this ZIP: preserved under `Attachments/User Supplied Additions - Original Sources/Learnings/Data Modeling/`.
