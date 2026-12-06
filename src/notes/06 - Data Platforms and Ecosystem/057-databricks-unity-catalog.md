---
type: study-topic
area: Data Engineering
topic: "Databricks: Unity Catalog"
source_url: "https://chatgpt.com/share/684b0f69-b648-8001-b1eb-8983f8c09e9c"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# Databricks: Unity Catalog

**Source:** https://chatgpt.com/share/684b0f69-b648-8001-b1eb-8983f8c09e9c

---

Here's a detailed overview of Unity Catalog in Databricks, with concrete examples and explanations along the three-level object hierarchy:

## 1. Metastore – Top Level

**Definition:** A Metastore is a regional, account-level repository that holds all metadata (schemas, tables, volumes, models, UDFs) and governs access rules.

**Setup:** Admins create or auto-enable a metastore per region, then attach one or more workspaces to it.

### Example

```sql
-- Check current metastore
SELECT CURRENT_METASTORE();
```

## 2. Catalogs

**Definition:** A logical container under the metastore—first level of the three-level namespace (catalog.schema.table).

**Purpose:** Used for isolation—e.g., "prod", "dev", or "hr_prod". Grants at this level apply to everything inside.

**Types:**

- **Standard:** for your own data
- **Foreign:** read-only mirror of external databases (Lakehouse Federation)
- **Shared:** for assets backed by Delta Sharing

**Storage:** Can configure managed (Delta) or external storage per catalog.

### Example

```sql
CREATE CATALOG dev_catalog
  MANAGED LOCATION 's3://my-bucket/dev-catalog/';

GRANT USE_CATALOG ON CATALOG dev_catalog TO `data-engineers`;
```

## 3. Schemas (a.k.a. Databases)

**Definition:** Second-level folders within a catalog containing tables, views, volumes, models, functions.

**Purpose:** Further logical or functional grouping for teams, use-cases, environments.

**Storage:** You can specify schema-level storage location (optional).

### Example

```sql
CREATE SCHEMA dev_catalog.analytics
  MANAGED LOCATION 's3://my-bucket/dev-analytics/';
GRANT CREATE TABLE ON SCHEMA dev_catalog.analytics TO `analytics-team`;
```

## 4. Objects within Schemas

Contain various data and AI assets—each addressable via three-level naming: `catalog.schema.object_name`.

### a) Tables & Views

- **Managed tables:** Data lifecycle and files fully managed by Databricks (Delta Lake)
- **External tables:** Data stored externally, but query access is managed by Unity Catalog

### Example

```sql
CREATE TABLE dev_catalog.analytics.customer_orders (
  order_id STRING,
  amount DOUBLE,
  order_ts TIMESTAMP
);
GRANT SELECT ON TABLE dev_catalog.analytics.customer_orders TO `reporting-group`;
```

### b) Volumes

Govern non-tabular data (e.g. JSON, Parquet, media). They follow similar rules to tables and can be managed or external.

### Example

```sql
CREATE VOLUME dev_catalog.analytics.raw_logs;
GRANT READ VOLUME ON VOLUME dev_catalog.analytics/raw_logs TO `etl-team`;
```

### c) Models

MLflow-logged models registered as Unity Catalog assets.

Versions tracked, with governance at model/catalog/schema hierarchy.

### Example (PySpark)

```python
import mlflow

# Log model
mlflow.sklearn.autolog()

# Register model to prod schema
mlflow.register_model("runs:/<run_id>/model", "prod.ml_models.user_classifier")
```

### d) Functions (UDFs)

SQL or Python functions defined centrally and reusable across workspaces.

### Examples

```sql
CREATE OR REPLACE FUNCTION dev_catalog.analytics.calc_bmi(
  weight DOUBLE, height DOUBLE
) RETURNS DOUBLE
LANGUAGE SQL
RETURN weight / (height * height);

CREATE OR REPLACE FUNCTION dev_catalog.analytics.greet(name STRING)
RETURNS STRING
LANGUAGE PYTHON AS $$
  return f"Hello, {name}!"
$$;
```

Use in SQL or PySpark:

```sql
SELECT dev_catalog.analytics.calc_bmi(w, h) FROM users;
```

```python
df.withColumn("bmi", expr("dev_catalog.analytics.calc_bmi(weight, height)"))
```

## 5. Non-data Securable Objects

Managed outside catalog/schema but still in metastore:

Storage credentials, external locations, connections, shares/providers/recipients, clean rooms.

### Example

```sql
CREATE EXTERNAL LOCATION ext_orders_loc
  URL 's3://shared-data/orders/'
  WITH (CREDENTIAL storage_creds1);
GRANT READ_EXTERNAL_LOCATION ON EXTERNAL LOCATION ext_orders_loc TO `etl-team`;
```

## Governance & Controls

- **RBAC** using SQL GRANT/REVOKE at any level (catalog, schema, table, volume, model, function)
- **Lineage & auditing** tracked automatically across queries and jobs down to column-level
- **Data discovery** via Catalog Explorer: tags, documentation, usage statistics

## Real-World Example

Imagine you're building an analytics platform:

- **Catalog:** `prod_catalog` locked down; only reporting team gets SELECT
- **Schema:** `prod_catalog.sales` with analytics tables & UDFs
- **Tables:** `customer_orders`, `sales_summary`
- **Volume:** `prod_catalog.sales/raw_json` stores original JSON data
- **Function:** `prod_catalog.sales.calc_vat(sales_amount)` for tax logic

**Governance:**

- Reports team: SELECT on tables, EXECUTE on UDF
- ETL team: CREATE on schema, READ/WRITE on volume
- Ownership & Auditing: Table owners add documentation & tags; system tracks who ran each query

## Summary

| Level | Objects |
|-------|---------|
| Metastore | Container for all governance—one per region |
| Catalog | Organizational unit; isolation boundary (prod/dev) |
| Schema | Logical grouping within a catalog |
| Objects | Data & AI assets: Tables, Views, Volumes, Models, Functions |
| Other Assets | Storage credentials, external locations, shares, connections, clean rooms |

Unity Catalog gives you fine-grained, centralized access control, auditing, lineage, and discoverability, all rooted in that three-level namespace model. It supports modern data governance, whether for analytics or AI.