# Data Modeling and Warehousing

Back to [[Data Engineering Home]].

This subject area covers dimensional modeling, fact-table design, grain, historical dimensions, and practical modeling case studies.

## Core learning path

1. [[grain-of-a-fact-table]] — define what one row represents before designing a table.
2. [[types-of-fact-tables]] — choose transaction, periodic snapshot, or accumulated snapshot patterns.
3. [[accumulated-snapshot-fact-table]] — model a finite lifecycle with milestone dates and progressive updates.
4. [[data-modeling-practice-and-engagement-terms]] — understand engagement, churn, conversion, retention, cohorts, KPIs, and the modeling workflow.
5. [[applied-data-modeling-case-studies]] — work through telecom, food delivery, and fintech designs.

## Existing topic notes

- [[076-data-modeling]] — Data Modeling
- [[044-data-modeling-master-table-cumulative-table-design-backfilling-olap-cube]] — Master tables, cumulative tables, backfilling, and OLAP cubes
- [[019-data-modelling-facts-dimensions-star-snowflake-galaxy-schema-delta-tables]] — Facts, dimensions, star/snowflake/galaxy schemas, and Delta tables
- [[034-data-warehouse-data-lakehouse-datalake]] — Data warehouse, data lakehouse, and data lake
- [[026-pyspark-slowly-changing-dimensions]] — Slowly changing dimensions
- [[078-types-of-fact-dimension-tables]] — Types of fact and dimension tables
- [[056-ual-data-model]] — Airline / UAL data model

## Additional foundations

- [[relational-data-modeling-foundations]] — ER modeling, cardinality, normalization, denormalization, and how operational models relate to dimensional models.
- Full supplied reference: [[Data_Modeling_Complete_Guide.pdf]].

## Design principles to remember

- Start from business processes and questions, not a list of desired tables.
- Declare grain before selecting measures and dimensions.
- Separate event history from current state.
- Make time, reversals, late-arriving events, and reactivation explicit.
- Check additivity and join fan-out before trusting aggregate metrics.
