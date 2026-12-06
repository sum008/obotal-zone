---
type: study-topic
area: Data Engineering
topic: "Pyspark: TempView VS globalTempView"
source_url: "https://chatgpt.com/share/6729980a-ae38-8001-9470-de7f064a53f7"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: TempView VS globalTempView

**Source:** https://chatgpt.com/share/6729980a-ae38-8001-9470-de7f064a53f7

**Page title:** TempView vs GlobalTempView

---

In PySpark, both `createOrReplaceTempView` and `createOrReplaceGlobalTempView` allow you to register a DataFrame as a SQL temporary view, making it accessible to SQL queries. However, there are some key differences between them:

### 1. createOrReplaceTempView

**Scope:** The view created is session-scoped. It exists only for the duration of the current Spark session and is not accessible from other sessions.

**Usage:** Use `createOrReplaceTempView("view_name")` when you want to create a temporary view that is accessible only within the current session.

**Example:**

```python
df.createOrReplaceTempView("temp_view")
spark.sql("SELECT * FROM temp_view").show()
```

### 2. createOrReplaceGlobalTempView

**Scope:** The view created is global and accessible across different Spark sessions, as long as the Spark application is running.

**Naming:** Global temporary views are stored in the `global_temp` database, and you must prefix the view name with `global_temp.` when querying it.

**Usage:** Use `createOrReplaceGlobalTempView("view_name")` when you need a temporary view accessible across multiple sessions.

**Example:**

```python
df.createOrReplaceGlobalTempView("global_view")
spark.sql("SELECT * FROM global_temp.global_view").show()
```

**Key Differences**

| Feature | createOrReplaceTempView | createOrReplaceGlobalTempView |
| --- | --- | --- |
| Scope | Session-specific | Application-wide |
| Access in other sessions | No | Yes |
| Database location | Default database | global_temp database |
| Recommended for | Session-specific operations | Multi-session operations within the app |

Choose `createOrReplaceTempView` for session-local queries, and `createOrReplaceGlobalTempView` if you need the view accessible across sessions.