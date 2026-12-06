---
type: study-topic
area: Data Engineering
topic: "Pyspark: Parse nested JSON"
source_url: "https://chatgpt.com/share/67299e61-8d0c-8001-aac5-fc80528ab8a9"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: Parse Nested JSON

**Source:** https://chatgpt.com/share/67299e61-8d0c-8001-aac5-fc80528ab8a9

---

Parsing nested JSON data into a Spark DataFrame in PySpark requires a few steps, especially when working with complex JSON structures with nested arrays and fields. Let's walk through an example where we have deeply nested JSON, and we need to extract specific fields into a flattened, well-structured DataFrame.

## Sample Nested JSON Data

Let's assume you have JSON data in the following format:

```json
{
  "name": "John Doe",
  "email": "johndoe@example.com",
  "address": {
    "street": "123 Main St",
    "city": "Springfield",
    "postal": {
      "code": "12345",
      "country": "USA"
    }
  },
  "orders": [
    {
      "id": "1001",
      "items": [
        {"product": "laptop", "price": 1200, "quantity": 1},
        {"product": "mouse", "price": 25, "quantity": 2}
      ]
    },
    {
      "id": "1002",
      "items": [
        {"product": "keyboard", "price": 100, "quantity": 1}
      ]
    }
  ]
}
```

Our goal is to parse this JSON into a DataFrame, with columns representing each layer of nested information, such as name, email, address.street, address.city, address.postal.code, orders.id, orders.items.product, etc.

---

## Step 1: Loading the JSON Data

Start by loading the JSON data into a DataFrame using `spark.read.json`.

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import explode, col

# Initialize Spark session
spark = SparkSession.builder.appName("ParseNestedJSON").getOrCreate()

# Load JSON file (assuming JSON is in a file called 'data.json')
# If it's a JSON string, you can use spark.read.json(sc.parallelize([json_string]))
df = spark.read.json("path/to/data.json")

# Show the schema to understand the structure
df.printSchema()
```

---

## Step 2: Exploding Nested Arrays and Flattening Structure

This JSON structure contains:

- A nested dictionary under `address`.
- An array of dictionaries under `orders`.
- An array of dictionaries within `orders.items`.

To work with these nested structures, we can use `explode` to flatten arrays and `select` to extract nested fields.

### Extracting address Fields

Let's extract the fields within `address` and `address.postal`:

```python
# Flatten `address` and `address.postal`
df = df.select(
    col("name"),
    col("email"),
    col("address.street").alias("street"),
    col("address.city").alias("city"),
    col("address.postal.code").alias("postal_code"),
    col("address.postal.country").alias("country"),
    col("orders")  # Keep the orders array for further processing
)
```

### Exploding and Flattening orders

Since `orders` is an array, we can use `explode` to turn each order in the array into a separate row:

```python
# Explode `orders` array to create a row for each order
df = df.withColumn("order", explode(col("orders")))

# Extract fields from each `order` item
df = df.select(
    "name",
    "email",
    "street",
    "city",
    "postal_code",
    "country",
    col("order.id").alias("order_id"),
    col("order.items").alias("items")  # Keep `items` array for further processing
)
```

### Exploding and Flattening items

Similarly, `items` is an array, so we'll use `explode` again to get each item in a new row, along with its product, price, and quantity:

```python
# Explode `items` array to create a row for each item within each order
df = df.withColumn("item", explode(col("items")))

# Select final flattened fields
df = df.select(
    "name",
    "email",
    "street",
    "city",
    "postal_code",
    "country",
    "order_id",
    col("item.product").alias("product"),
    col("item.price").alias("price"),
    col("item.quantity").alias("quantity")
)

# Show final DataFrame
df.show(truncate=False)
```

---

## Final DataFrame Schema and Output

After these transformations, the final DataFrame will have a flat structure, with columns like:

| name | email | street | city | postal_code | country | order_id | product | price | quantity |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| John Doe | johndoe@example.com | 123 Main St | Springfield | 12345 | USA | 1001 | laptop | 1200 | 1 |
| John Doe | johndoe@example.com | 123 Main St | Springfield | 12345 | USA | 1001 | mouse | 25 | 2 |
| John Doe | johndoe@example.com | 123 Main St | Springfield | 12345 | USA | 1002 | keyboard | 100 | 1 |

---

## Explanation of Key Functions

- **`explode(column)`**: This function takes an array and "explodes" it, creating a new row for each element in the array.
- **`col("column_name")`**: This function is used to select a column. It's helpful when accessing nested fields.
- **`withColumn(new_column, expression)`**: This function creates a new column based on an expression, often used with `explode`.

By following this approach, you can parse and flatten any complex nested JSON structure into a DataFrame in PySpark.