---
type: study-topic
area: Data Engineering
topic: "Pyspark: Reading complex JSON"
source_url: "https://chatgpt.com/share/67074196-3d30-8001-a262-bc26e144613c"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark: Reading Complex JSON

**Source:** https://chatgpt.com/share/67074196-3d30-8001-a262-bc26e144613c

---

In PySpark, you can read complex JSON data using the `spark.read.json()` method. Complex JSONs often have nested structures, arrays, and key-value pairs that require some attention when processing. PySpark's DataFrame API allows you to work with complex JSON data in a distributed way, similar to how you'd work with simpler tabular data.

---

## Example of a Complex JSON

Here is an example of a complex JSON structure that includes nested objects and arrays:

```json
{
  "name": "John Doe",
  "age": 30,
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "zip": "10001"
  },
  "phoneNumbers": [
    {
      "type": "home",
      "number": "212-555-1234"
    },
    {
      "type": "work",
      "number": "646-555-5678"
    }
  ],
  "email": "johndoe@example.com",
  "children": [
    {
      "name": "Jane Doe",
      "age": 10
    },
    {
      "name": "Jake Doe",
      "age": 12
    }
  ]
}
```

---

## Steps to Read Complex JSON in PySpark

1. **Initialize SparkSession:** This is necessary to interact with Spark.
2. **Read the JSON File:** Use `spark.read.json()` to read the complex JSON file into a DataFrame.
3. **Explode Nested Arrays (if needed):** You can use the `explode()` function to flatten arrays.
4. **Access Nested Columns:** You can access nested columns using dot notation.

---

## PySpark Code Example

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import explode, col

# Initialize Spark session
spark = SparkSession.builder.appName("ComplexJSONExample").getOrCreate()

# Path to the complex JSON file
json_file_path = "/path/to/complex_json_file.json"

# Read the JSON file into a DataFrame
df = spark.read.json(json_file_path)

# Show the schema of the DataFrame to understand its structure
df.printSchema()

# Select some fields
df.select("name", "age", "email", "address.city", "address.zip").show()

# Explode the phoneNumbers array to access its elements
phone_df = df.withColumn("phone", explode(col("phoneNumbers")))

# Accessing the type and number fields inside the exploded phone array
phone_df.select("name", "phone.type", "phone.number").show()

# Explode the children array to access the child name and age
children_df = df.withColumn("child", explode(col("children")))

# Select the child name and age along with the parent's name
children_df.select("name", "child.name", "child.age").show()
```

### Explanation

- **Reading JSON:** The `spark.read.json()` method reads the JSON file and infers the schema. You can check the structure with `printSchema()`.
- **Accessing Nested Fields:** You can directly access nested fields using dot notation, like `address.city`.
- **Exploding Arrays:** For fields that contain arrays, like `phoneNumbers` or `children`, you need to use `explode()` to flatten them out into separate rows. This allows you to work with each element individually.
- **Selecting Data:** Once arrays are exploded, you can access the inner fields like `phone.type` or `child.name`.

---

## Sample Output

### Schema

```
root
 |-- name: string (nullable = true)
 |-- age: long (nullable = true)
 |-- address: struct (nullable = true)
 |    |-- street: string (nullable = true)
 |    |-- city: string (nullable = true)
 |    |-- zip: string (nullable = true)
 |-- phoneNumbers: array (nullable = true)
 |    |-- element: struct (containsNull = true)
 |    |    |-- type: string (nullable = true)
 |    |    |-- number: string (nullable = true)
 |-- email: string (nullable = true)
 |-- children: array (nullable = true)
 |    |-- element: struct (containsNull = true)
 |    |    |-- name: string (nullable = true)
 |    |    |-- age: long (nullable = true)
```

### Selected Fields

```
+--------+---+-------------------+---------+-----+
|    name|age|              email|     city|  zip|
+--------+---+-------------------+---------+-----+
|John Doe| 30|johndoe@example.com|New York|10001|
+--------+---+-------------------+---------+-----+
```

### Exploded Arrays (phoneNumbers)

```
+--------+----+------------+
|    name|type|      number|
+--------+----+------------+
|John Doe|home|212-555-1234|
|John Doe|work|646-555-5678|
+--------+----+------------+
```

### Summary

- Nested JSON fields can be accessed directly using dot notation.
- Arrays need to be exploded to flatten them into individual rows.
- PySpark's DataFrame API allows you to manipulate complex nested data structures effectively.

---

## get_json_object Function

`get_json_object` is a built-in function in PySpark that extracts a specific field from a JSON string. It works on JSON strings stored in a column (rather than JSON structures like in the example above). This is especially useful when your data includes a JSON-encoded string as a field and you need to extract specific elements from it.

### How get_json_object Works

- **Input:** A column that contains JSON strings.
- **Output:** A new column with the extracted JSON field as a string.

### Syntax

```python
get_json_object(col, path)
```

- `col`: The column containing the JSON string.
- `path`: The JSON path expression to specify the field you want to extract. The path uses dot notation (`$.field.subfield`) to navigate through the JSON structure.

### Example JSON String

```json
{"name":"John Doe", "age":30, "address":{"city":"New York", "zip":"10001"}}
```

### Example PySpark Code

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import get_json_object

# Initialize Spark session
spark = SparkSession.builder.appName("GetJSONObjectExample").getOrCreate()

# Example data: JSON strings in a DataFrame
data = [
    ('{"name":"John Doe", "age":30, "address":{"city":"New York", "zip":"10001"}}',),
    ('{"name":"Jane Doe", "age":25, "address":{"city":"Los Angeles", "zip":"90001"}}',)
]

# Create DataFrame
df = spark.createDataFrame(data, ["json_string"])

# Extract fields from JSON using get_json_object
df.select(
    get_json_object("json_string", "$.name").alias("name"),
    get_json_object("json_string", "$.age").alias("age"),
    get_json_object("json_string", "$.address.city").alias("city")
).show()
```

### Explanation

- `get_json_object("json_string", "$.name")`: Extracts the `name` field from the JSON string.
- `get_json_object("json_string", "$.age")`: Extracts the `age` field.
- `get_json_object("json_string", "$.address.city")`: Extracts the `city` field from the nested `address` object.

### Output

```
+--------+---+-----------+
|    name|age|       city|
+--------+---+-----------+
|John Doe| 30|   New York|
|Jane Doe| 25|Los Angeles|
+--------+---+-----------+
```

### Key Points

- The `get_json_object` function allows you to navigate through complex JSON structures stored as strings in columns.
- The path argument uses the `$.` syntax to traverse the JSON structure, where `$` refers to the root of the JSON object.
- This function is particularly useful when you're dealing with JSON-formatted strings within a column rather than actual JSON files.

---

## Examples of explode Function

The `explode` function in PySpark is used to transform an array or map column into multiple rows. This is particularly useful when a column contains nested data, such as arrays, and you want to "flatten" that data into individual rows for easier processing.

### Syntax

```python
explode(col)
```

- `col`: The column that contains an array or map to be exploded.

---

### Example 1: Exploding an Array Column

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import explode

# Initialize Spark session
spark = SparkSession.builder.appName("ExplodeExample").getOrCreate()

# Sample data with an array column
data = [
    (1, ["apple", "banana", "grape"]),
    (2, ["orange", "peach"]),
    (3, [])
]

# Create DataFrame
df = spark.createDataFrame(data, ["id", "fruits"])

# Show initial DataFrame
df.show(truncate=False)
```

**Output (Before Explode):**
```
+---+-----------------------+
| id|fruits                 |
+---+-----------------------+
| 1 |[apple, banana, grape]  |
| 2 |[orange, peach]         |
| 3 |[]                     |
+---+-----------------------+
```

**Using explode:**
```python
# Apply explode to the "fruits" column
exploded_df = df.withColumn("fruit", explode(df.fruits))

# Show exploded DataFrame
exploded_df.show(truncate=False)
```

**Output (After Explode):**
```
+---+--------+
| id|fruit   |
+---+--------+
| 1 |apple   |
| 1 |banana  |
| 1 |grape   |
| 2 |orange  |
| 2 |peach   |
+---+--------+
```

Note: Row with id=3 is dropped because the array was empty.

---

### Example 2: Exploding a Map Column

```python
# Sample data with a map column
data = [
    (1, {"name": "John", "age": "30"}),
    (2, {"name": "Jane", "age": "25"})
]

# Create DataFrame
df = spark.createDataFrame(data, ["id", "info"])

# Show initial DataFrame
df.show(truncate=False)
```

**Output (Before Explode):**
```
+---+------------------------+
| id|info                    |
+---+------------------------+
| 1 |{name -> John, age -> 30}|
| 2 |{name -> Jane, age -> 25}|
+---+------------------------+
```

**Using explode:**
```python
# Apply explode to the "info" column (which is a map)
exploded_map_df = df.withColumn("info_exploded", explode(df.info))

# Show exploded DataFrame
exploded_map_df.show(truncate=False)
```

**Output (After Explode):**
```
+---+-------------+
| id|info_exploded|
+---+-------------+
| 1 |name -> John |
| 1 |age -> 30    |
| 2 |name -> Jane |
| 2 |age -> 25    |
+---+-------------+
```

---

### Example 3: Exploding Nested Arrays

```python
# Sample data with a nested array column
data = [
    (1, [["apple", "banana"], ["grape"]]),
    (2, [["orange"], ["peach", "kiwi"]])
]

# Create DataFrame
df = spark.createDataFrame(data, ["id", "nested_fruits"])

# Show initial DataFrame
df.show(truncate=False)
```

**Output (Before Explode):**
```
+---+---------------------------+
| id|nested_fruits               |
+---+---------------------------+
| 1 |[[apple, banana], [grape]]  |
| 2 |[[orange], [peach, kiwi]]   |
+---+---------------------------+
```

**Using explode Twice:**
```python
# Apply explode twice to flatten the nested arrays
flattened_df = df.withColumn("fruit", explode(explode(df.nested_fruits)))

# Show flattened DataFrame
flattened_df.show(truncate=False)
```

**Output (After Explode):**
```
+---+--------+
| id|fruit   |
+---+--------+
| 1 |apple   |
| 1 |banana  |
| 1 |grape   |
| 2 |orange  |
| 2 |peach   |
| 2 |kiwi    |
+---+--------+
```

---

### Key Points

- **Arrays:** When `explode` is used on an array, it creates a new row for each element in the array, repeating the other columns.
- **Maps:** When `explode` is used on a map, it creates a new row for each key-value pair, with two columns: one for the key and one for the value.
- **Multiple Explodes:** You can apply `explode` multiple times if you have nested arrays.

The `explode` function is very useful when you need to flatten complex structures in JSON or other nested data types stored in PySpark DataFrames.

---

## Further Processing After Exploding a Map

Once you've exploded a map and obtained the `info_exploded` column in the format of key-value pairs (`key -> value`), you can further process the data to extract the keys and values into separate columns.

### Steps to Further Process the Data

1. **Split the `info_exploded` column into key and value:** Use `split()` to separate the key and value parts.
2. **Pivot or filter based on the key:** Depending on the use case, you might want to either pivot the data to get a column for each key (e.g., `name`, `age`) or filter based on specific keys.

### Example Code

```python
from pyspark.sql.functions import split, col

# Split the "info_exploded" column into "key" and "value" using the "->" separator
split_df = exploded_map_df.withColumn("key", split(col("info_exploded"), " -> ").getItem(0)) \
                          .withColumn("value", split(col("info_exploded"), " -> ").getItem(1))

# Show the DataFrame with separate key and value columns
split_df.select("id", "key", "value").show(truncate=False)
```

**Output (After Splitting):**
```
+---+----+-----+
| id| key|value|
+---+----+-----+
|  1|name| John|
|  1| age|   30|
|  2|name| Jane|
|  2| age|   25|
+---+----+-----+
```

---

### Option 1: Pivot the Data (Get Key-Value as Separate Columns)

You can use the `pivot()` function to transform rows into columns, where each key becomes a column. This way, you'll have separate columns for `name` and `age`.

```python
# Pivot the data based on the "key" column to create separate columns for each key
pivot_df = split_df.groupBy("id").pivot("key").agg({"value": "first"})

# Show the pivoted DataFrame
pivot_df.show(truncate=False)
```

**Output (After Pivoting):**
```
+---+----+-----+
| id|age |name |
+---+----+-----+
|  1| 30 | John|
|  2| 25 | Jane|
+---+----+-----+
```

---

### Option 2: Filter Based on Specific Keys

If you want to filter and use only specific keys, such as `name` or `age`, you can do so using the `filter()` function.

```python
# Filter rows where the "key" is "name"
name_df = split_df.filter(col("key") == "name")

# Show the filtered DataFrame
name_df.select("id", "value").withColumnRenamed("value", "name").show(truncate=False)
```

**Output (After Filtering for name):**
```
+---+-----+
| id|name |
+---+-----+
|  1| John|
|  2| Jane|
+---+-----+
```

---

### Summary of Options

- **Splitting:** We used the `split()` function to split the key-value pairs into separate columns.
- **Pivoting:** We can use the `pivot()` function to create a column for each unique key (e.g., `name`, `age`).
- **Filtering:** You can filter based on specific keys (e.g., `name`, `age`) using the `filter()` function.

This allows you to reshape and analyze your data based on the key-value pairs after exploding a map column.

---

## Accessing Array Elements in get_json_object

When working with arrays in JSON using the `get_json_object()` function in PySpark, you can access specific elements of the array using a zero-based index in the JSON path expression.

### Syntax for Accessing Array Elements

To access the 0th element of an array in a JSON string, you use the following syntax in the path expression:

```python
$.array_field[0]
```

Where:
- `$.` is the root of the JSON object.
- `array_field` is the field in the JSON that contains the array.
- `[0]` specifies that you want to access the first (0th) element of the array.

---

### Example: Accessing the 0th Element of an Array in a JSON String

Let's say we have a DataFrame that contains a JSON string, and one of the fields is an array.

**Example JSON String:**
```json
{
  "name": "John Doe",
  "fruits": ["apple", "banana", "grape"]
}
```

**PySpark Code to Access Array Elements:**

```python
from pyspark.sql import SparkSession
from pyspark.sql.functions import get_json_object

# Initialize Spark session
spark = SparkSession.builder.appName("GetJSONObjectArrayExample").getOrCreate()

# Example data with an array inside the JSON string
data = [
    ('{"name":"John Doe", "fruits":["apple", "banana", "grape"]}',),
    ('{"name":"Jane Doe", "fruits":["orange", "peach", "kiwi"]}',)
]

# Create DataFrame
df = spark.createDataFrame(data, ["json_string"])

# Extract the 0th element from the "fruits" array
df.select(
    get_json_object("json_string", "$.name").alias("name"),
    get_json_object("json_string", "$.fruits[0]").alias("first_fruit"),
    get_json_object("json_string", "$.fruits[1]").alias("second_fruit")
).show(truncate=False)
```

### Explanation

- `$.name`: Extracts the `name` field from the JSON.
- `$.fruits[0]`: Extracts the 0th element ("apple") from the fruits array.
- `$.fruits[1]`: Extracts the 1st element ("banana") from the fruits array.

### Output

```
+--------+-----------+------------+
|name    |first_fruit|second_fruit|
+--------+-----------+------------+
|John Doe|apple      |banana      |
|Jane Doe|orange     |peach       |
+--------+-----------+------------+
```

---

### Accessing Other Array Elements

You can access other elements of the array by simply changing the index in the path expression:

- For the second element, use `$.fruits[1]`.
- For the third element, use `$.fruits[2]`, and so on.

### Important Notes

- If the index exceeds the length of the array (e.g., trying to access `$.fruits[10]` when there are only 3 elements), it will return `null`.
- The `get_json_object()` function always returns a string, so if you're extracting numeric or boolean values, you may need to cast them afterward.

This is how you can access specific elements of an array within a JSON string in PySpark using `get_json_object()`.