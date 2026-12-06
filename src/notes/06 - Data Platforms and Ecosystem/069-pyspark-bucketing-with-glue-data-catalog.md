---
type: study-topic
area: Data Engineering
topic: "PySpark: Bucketing with Glue Data Catalog"
source_url: "https://chatgpt.com/share/6881c141-86c0-800b-8026-ae7876e45ab6"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/06-data-platforms-and-ecosystem
---

# PySpark: Bucketing with Glue Data Catalog

**Source:** https://chatgpt.com/share/6881c141-86c0-800b-8026-ae7876e45ab6

---

## Can I use PostgreSQL on AWS RDS for PySpark Bucketing?

**Short Answer:** No, you cannot use PostgreSQL or other non-Hive external tables (like those in RDS) directly for Spark bucketing-based optimizations such as bucket join optimization. Bucketing in PySpark is a Spark-native feature, tightly coupled with Hive-compatible formats (like ORC, Parquet) stored in HDFS, S3, or Hive metastore.

### Why Bucketing Works Only with Hive-like Tables

Bucketing in Spark requires:

- Knowledge of bucket number and hash function (which Spark/Hive uses for writing data)
- Control over the physical layout of the table
- Tables to be written using `DataFrameWriter.bucketBy(...).sortBy(...)` and then saved in a format Spark can read efficiently (e.g., Parquet, ORC)
- Tables must be read using Spark SQL or DataFrame APIs from Spark-managed storage (Hive metastore, S3, HDFS), not RDS or JDBC

### Limitations of PostgreSQL and RDS

- No control over how PostgreSQL partitions/buckets the data – PostgreSQL uses its own internal execution engine
- Cannot guarantee consistent hash bucketing between Spark and PostgreSQL
- Spark reads data from PostgreSQL via JDBC, which doesn't expose bucketing info
- Spark has no knowledge of the physical layout of the data in PostgreSQL, so bucketed join optimization is impossible

### Recommended Pattern: Extract and Convert

If you're working with PostgreSQL or any JDBC source, but still want bucketing optimization:

1. Extract the data from PostgreSQL to Spark DataFrames
2. Write the extracted DataFrame in a bucketed format to S3/HDFS:
```python
df.write \
  .bucketBy(8, "join_key") \
  .sortBy("join_key") \
  .format("parquet") \
  .saveAsTable("bucketed_table")
```
3. Use Spark SQL to join this bucketed table with other similarly bucketed tables (e.g., fact-dimension joins)

Spark will now avoid shuffle if:
- Both sides are bucketed on the same column
- Both have the same number of buckets
- Buckets are aligned

### Alternative Optimization for RDS Data

- Cache the JDBC read using `df.cache()` if reused multiple times
- Materialize the JDBC output to Spark-optimized Parquet files on S3 with bucketing
- Use Spark broadcast join if the RDS data is small

### Summary Comparison

| Feature | Hive Table / Parquet (S3/HDFS) | PostgreSQL (RDS via JDBC) |
|---------|-------------------------------|---------------------------|
| Supports Bucketing | ✅ | ❌ |
| Join optimization via buckets | ✅ | ❌ |
| Shuffle avoidance with buckets | ✅ | ❌ |
| Spark-compatible storage | ✅ | ❌ |
| Ideal for large joins | ✅ | ❌ |

---

## Bucketing Options in AWS (Beyond Hive)

Since you're in the AWS ecosystem, here's a breakdown of alternatives to Hive for enabling Spark bucketing and related optimizations in PySpark:

### 1. Amazon S3 + Hive Metastore (or AWS Glue Catalog)

**Format:** Parquet / ORC  
**Compatible with:** Spark bucketing

Store bucketed tables on S3, with metadata managed via Hive metastore or AWS Glue Data Catalog.

**Pros:**
- Native support in Spark
- Scales with data size
- Integrates with EMR and Glue Jobs
- No shuffle joins if bucketed correctly

```python
df.write \
  .bucketBy(8, "id") \
  .sortBy("id") \
  .format("parquet") \
  .saveAsTable("my_bucketed_table")  # this uses Glue catalog if configured
```

### 2. AWS Lake Formation + Amazon S3

Under the hood, it's just S3 + AWS Glue Data Catalog + fine-grained access control. You can still bucket files using Spark, and Lake Formation just adds governance/security.

**Best when:**
- You need fine-grained access (row/column-level security)
- You have multiple teams querying shared data in S3

### 3. Delta Lake on Amazon S3

Delta Lake now supports Z-ordering and data skipping, but doesn't natively support Spark bucketing (as of now). However, for many use cases, Z-ordering + partitioning gives similar or even better optimization than bucketing.

**Best when:**
- You want ACID transactions
- You want streaming + batch support
- You want schema evolution, time travel, etc.

⚠️ Not for bucket join optimization, but good alternative to bucketing for performance.

### 4. Apache Hudi or Iceberg on Amazon S3

Same story as Delta — more suited for streaming and upserts. Iceberg is the future of queryable data lakes, supports metadata-based pruning. Both can integrate with AWS Glue / Athena / EMR.

⚠️ Hudi and Iceberg don't yet support Spark bucketing natively for join optimization (though Iceberg is planning something similar with hash-partitioned layouts).

### What Doesn't Support Spark Bucketing

| Storage/Service | Bucketing Support | Notes |
|-----------------|-------------------|-------|
| Amazon RDS (Postgres, MySQL) | ❌ | JDBC read only, Spark can't optimize joins |
| Amazon Redshift | ❌ | No bucket support in Spark, only JDBC/UNLOAD-LOAD |
| DynamoDB | ❌ | Key-value store, no Spark bucketing |
| Athena | ❌ | Query engine, not a storage backend |

### Recommended Setup (Best Practice on AWS)

If you want Spark bucketing-based optimizations, use EMR or Glue Spark jobs + S3 + Glue Data Catalog:

- Store data in Parquet/ORC on S3
- Register bucketed tables in AWS Glue Catalog (or Hive metastore)
- Ensure both sides of join are:
  - Bucketed on same column
  - Same number of buckets
  - Saved via `.saveAsTable(...)`
- Join using Spark SQL or DataFrame API

⚠️ Spark will not apply bucket optimizations unless you use `saveAsTable` with Glue Catalog or Hive Metastore.

### Summary: Alternatives to Hive for Bucketing in AWS

| Option | Storage | Catalog/Metastore | Bucketing Support | Notes |
|--------|---------|-------------------|-------------------|-------|
| S3 + Glue Catalog | S3 | AWS Glue | ✅ Yes | Most recommended |
| S3 + Hive Metastore | S3 | Self-managed Hive | ✅ Yes | Works well with EMR |
| Delta Lake on S3 | S3 | Glue / Hive | ❌ (Z-order instead) | Good for ACID/streaming |
| Iceberg / Hudi on S3 | S3 | Glue / Hive | ❌ (future support) | Great for modern lakehouses |

---

## Deep Dive: Glue Data Catalog + Glue for Bucketing in PySpark

### What is Bucketing in Spark?

Bucketing is a way to physically cluster data on disk using a hash function of one or more columns, dividing it into a fixed number of buckets (files). It helps with:
- Shuffle-free joins (when both tables are bucketed on same column & number of buckets)
- Better sorting, skipping, and parallelism

### Required Components for Bucketing with Glue

| Component | Purpose |
|-----------|---------|
| AWS Glue Data Catalog | Stores table metadata (like Hive metastore) |
| AWS Glue Spark Job (or EMR) | Runs the PySpark code to read/write bucketed data |
| S3 | Stores the actual data (Parquet/ORC) |

### Step-by-Step: Bucketing in AWS Glue with Glue Catalog

#### 1. Enable Glue Catalog as Hive Metastore

In your AWS Glue Job, set:
```python
spark.conf.set("spark.sql.catalogImplementation", "hive")
```

If you're using EMR, make sure it points to Glue:
```bash
--conf spark.hadoop.hive.metastore.client.factory.class=com.amazonaws.glue.catalog.metastore.AWSGlueDataCatalogHiveClientFactory
```

#### 2. Create a Bucketed Table in PySpark

```python
df = spark.read.json("s3://your-bucket/input-data/")

# Save as bucketed table
df.write \
  .bucketBy(8, "customer_id") \       # 8 buckets based on hash of customer_id
  .sortBy("customer_id") \            # Optional: improves range scans
  .format("parquet") \
  .mode("overwrite") \
  .saveAsTable("my_bucketed_customers")
```

✔️ This writes bucketed files in S3 and registers the table in Glue Catalog.

#### 3. Query the Bucketed Table

```python
# This must be a table — not just a DataFrame
df1 = spark.table("my_bucketed_customers")

# Join with another similarly bucketed table
df2 = spark.table("bucketed_transactions")

joined = df1.join(df2, "customer_id")
```

⚠️ Spark will not skip shuffle unless:
- Both tables are bucketed
- On the same column
- With same number of buckets
- Read via `table(...)` or SQL, not just `read.parquet(...)`

#### 4. Confirm Bucketing Worked (No Shuffle)

Use the Spark UI:
- Look at Exchange stages
- If no shuffle on the join stage, bucket optimization worked

### Behind the Scenes: How Glue Catalog Stores Metadata

Tables created via `saveAsTable(...)` with bucketing will show metadata like:

```sql
SHOW CREATE TABLE my_bucketed_customers;

-- Output (simplified):
CREATE EXTERNAL TABLE `my_bucketed_customers` (
  `customer_id` int,
  `name` string
)
STORED AS PARQUET
LOCATION 's3://...'
CLUSTERED BY (customer_id) INTO 8 BUCKETS
```

This metadata is stored in Glue Catalog and visible in Athena as well.

### When Bucketing Helps

| Use Case | Benefit |
|----------|---------|
| Large fact-to-dim join | No shuffle |
| Repeated joins on same key | Faster query |
| Sorted bucket writes | Faster range scans |

### Common Pitfalls

| Pitfall | Why it Fails |
|---------|--------------|
| Reading via `.read.parquet(...)` | Bypasses table metadata |
| Mismatch in bucket number | Bucketing doesn't match |
| Using `save()` instead of `saveAsTable()` | Doesn't register metadata in Glue Catalog |
| Different bucket column order | Breaks bucketing logic |
| Spark version < 2.4 | Unstable bucketing behavior |

### Sample End-to-End Workflow

```python
# Set Glue Catalog as metastore
spark.conf.set("spark.sql.catalogImplementation", "hive")

# Read raw data
df_customers = spark.read.csv("s3://my-bucket/customers.csv", header=True, inferSchema=True)
df_txns = spark.read.csv("s3://my-bucket/transactions.csv", header=True, inferSchema=True)

# Write bucketed tables
df_customers.write \
  .bucketBy(8, "customer_id") \
  .sortBy("customer_id") \
  .format("parquet") \
  .mode("overwrite") \
  .saveAsTable("bucketed_customers")

df_txns.write \
  .bucketBy(8, "customer_id") \
  .sortBy("customer_id") \
  .format("parquet") \
  .mode("overwrite") \
  .saveAsTable("bucketed_txns")

# Now read and join (shuffle-free)
df1 = spark.table("bucketed_customers")
df2 = spark.table("bucketed_txns")

result = df1.join(df2, "customer_id")
result.show()
```

### Summary

| Feature | Description |
|---------|-------------|
| Storage | S3 (Parquet or ORC) |
| Catalog | Glue Data Catalog (like Hive metastore) |
| Table Creation | Use `bucketBy(...)`, `sortBy(...)`, `saveAsTable(...)` |
| Join Optimization | Only when reading from tables, not files |
| Use Cases | Large joins, repeated processing on same key, performance-critical jobs |

---

## Glue Catalog Setup: Is `spark.conf.set("spark.sql.catalogImplementation", "hive")` Enough?

Simply setting `spark.conf.set("spark.sql.catalogImplementation", "hive")` is required but not always sufficient for using Glue Data Catalog as Hive metastore in AWS Glue or EMR. It depends on your compute environment:

### 1. AWS Glue (Spark Job) ✅

You do not need any extra setup beyond:
```python
spark.conf.set("spark.sql.catalogImplementation", "hive")
```
**Why?** Glue Spark jobs already integrate with the AWS Glue Data Catalog out of the box. Behind the scenes, it automatically uses a Hive-compatible interface.

### 2. Amazon EMR (with Spark) ⚠️

You **do** need extra setup to point Spark to Glue Catalog, because EMR by default uses its own Hive metastore.

**Required Configuration:**
```bash
--conf spark.hadoop.hive.metastore.client.factory.class=com.amazonaws.glue.catalog.metastore.AWSGlueDataCatalogHiveClientFactory
--conf spark.sql.catalogImplementation=hive
```
Set this in `spark-defaults.conf` or pass via `spark-submit --conf ...`

Also ensure:
- The EMR cluster has an IAM role with permissions to access the Glue Catalog (`glue:GetTable`, `glue:GetDatabase`, etc.)
- You don't have Hive Metastore running locally unless needed

### 3. Local Spark (outside AWS) ⚠️

You can use Glue Catalog as Hive metastore, but you need to:
- Add the AWS Glue Catalog Hive client JARs to your Spark session
- Set up AWS credentials
- Add config:

```python
spark = SparkSession.builder \
    .config("spark.sql.catalogImplementation", "hive") \
    .config("spark.hadoop.hive.metastore.client.factory.class",
            "com.amazonaws.glue.catalog.metastore.AWSGlueDataCatalogHiveClientFactory") \
    .enableHiveSupport() \
    .getOrCreate()
```

Include dependencies:
```bash
--jars /path/to/glue-assembly.jar
```

### IAM Permissions Required

Your Glue job or EMR role needs:
```json
{
  "Effect": "Allow",
  "Action": [
    "glue:GetTable",
    "glue:GetTables",
    "glue:GetDatabase",
    "glue:GetDatabases",
    "glue:CreateTable",
    "glue:UpdateTable",
    "glue:DeleteTable"
  ],
  "Resource": "*"
}
```

### Quick Validation

To confirm your config is working and using Glue Catalog:
```python
spark.sql("SHOW DATABASES").show()
spark.sql("SHOW TABLES IN default").show()
```
If you see the Glue databases and tables — setup is working ✅.

### Summary

| Environment | spark.sql.catalogImplementation | Extra Setup Needed? | Notes |
|-------------|--------------------------------|---------------------|-------|
| Glue Spark Job | "hive" | ❌ No | Works out of the box |
| EMR Spark Job | "hive" | ✅ Yes | Add Glue client config and IAM role |
| Local Spark | "hive" | ✅ Yes | Include JARs and credentials manually |

---

## EMR Hive Metastore vs Glue Data Catalog for Bucketing

### Short Answer

Yes, if you're using Amazon EMR, which comes with Hive metastore preconfigured, then you don't have to use AWS Glue Data Catalog specifically for bucketing or Hive table metadata. You can use the default Hive metastore on the EMR cluster.

### When Hive Metastore on EMR is Enough (No Glue Needed)

```python
spark.conf.set("spark.sql.catalogImplementation", "hive")
spark.sql("CREATE TABLE ... CLUSTERED BY (...) INTO ... BUCKETS")
```

Spark will:
- Store bucket metadata in the local Hive metastore (backed by Derby or optionally MySQL)
- Write bucketed data (e.g., to HDFS or S3, depending on your `spark.sql.warehouse.dir`)
- Use bucket-aware joins just fine

✔️ Ideal for one-off jobs, short-lived clusters, or when you're okay with non-persistent metadata.

### Why You Might Still Want Glue Catalog

#### 1. Persistence Beyond the Cluster's Life
- EMR's default Hive metastore is ephemeral
- When the cluster shuts down, you lose table metadata
- Glue Catalog is centralized, persistent, and shared across EMR, Glue jobs, Athena, Redshift Spectrum, Lake Formation

#### 2. Metadata Consistency
If you want multiple teams or jobs to reuse the same bucketed tables (across projects), Glue Catalog ensures central visibility.

#### 3. Governance & Access Control
Glue integrates with Lake Formation for fine-grained access control (column-level permissions) and centralized auditing.

### Comparison: EMR Hive Metastore vs Glue Catalog

| Feature | EMR Local Hive Metastore | Glue Data Catalog |
|---------|-------------------------|-------------------|
| Persistence | ❌ Lost when cluster ends | ✅ Persistent |
| Multi-job/table reuse | ❌ Local only | ✅ Shared globally |
| Works with Athena/Redshift | ❌ | ✅ Yes |
| Bucket Join Optimization | ✅ Yes | ✅ Yes |
| Setup Required | ✅ None | ✅ Minimal on EMR |
| Ideal For | Temp/test clusters | Prod-grade shared lake |

### Recommendation

| Use Case | Suggested Catalog |
|----------|-------------------|
| Testing / ephemeral cluster | EMR's local Hive metastore is fine |
| Production pipelines / long-term jobs | Glue Data Catalog strongly preferred |
| Multiple jobs / teams sharing data | Use Glue Catalog |
| Want to query via Athena/Redshift too | Use Glue Catalog |