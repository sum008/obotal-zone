---
type: study-topic
area: Data Engineering
topic: "PostgreSQL: Date String Functions"
source_url: "https://chatgpt.com/share/672998b6-9fc4-8001-83aa-944ac4d95e57"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/02-sql-and-databases
---

# PostgreSQL: Date String Functions

**Source:** https://chatgpt.com/share/672998b6-9fc4-8001-83aa-944ac4d95e57

---

PostgreSQL is incredibly versatile when it comes to working with dates, strings, types, and ad hoc functions. This document covers practical examples for each topic.

## 1. Date and DateTime Manipulation

In PostgreSQL, date and time data types include DATE, TIME, TIMESTAMP, and INTERVAL.

### Getting the Current Date and Time

```sql
SELECT CURRENT_DATE;       -- Returns the current date
SELECT CURRENT_TIMESTAMP;  -- Returns the current date and time
SELECT NOW();              -- Equivalent to CURRENT_TIMESTAMP
```

### Adding and Subtracting Dates

You can add or subtract days, months, or years from dates using the INTERVAL keyword.

```sql
SELECT '2024-01-01'::DATE + INTERVAL '1 year';  -- Adds 1 year
SELECT '2024-01-01'::DATE - INTERVAL '7 days';  -- Subtracts 7 days
```

### Calculating Age

You can calculate the difference between two dates using the AGE function.

```sql
SELECT AGE('2024-11-02', '2000-01-01');  -- Difference between two dates
```

### Extracting Parts of Date and Time

The EXTRACT function allows you to pull specific components, like the year, month, or day.

```sql
SELECT EXTRACT(YEAR FROM CURRENT_DATE);  -- Extracts the year
SELECT EXTRACT(MONTH FROM TIMESTAMP '2024-11-02 12:30:45');  -- Extracts the month
SELECT EXTRACT(DAY FROM TIMESTAMP '2024-11-02 12:30:45');    -- Extracts the day
```

---

## 2. String Manipulation

### Concatenation

You can join strings using the `||` operator or the CONCAT function.

```sql
SELECT 'Hello' || ' ' || 'World!';          -- Using ||
SELECT CONCAT('Postgre', 'SQL', ' Rocks!'); -- Using CONCAT
```

### Changing Case

```sql
SELECT UPPER('postgresql');    -- Converts to uppercase
SELECT LOWER('POSTGRESQL');    -- Converts to lowercase
SELECT INITCAP('postgreSQL');  -- Capitalizes each word
```

### Substring and Length

```sql
SELECT SUBSTRING('PostgreSQL', 1, 8);  -- Extracts "PostgreS"
SELECT LENGTH('PostgreSQL');           -- Finds the length (10)
```

### Pattern Matching

Using LIKE and wildcards for pattern matching is helpful for searching within text.

```sql
SELECT 'Hello, PostgreSQL!' LIKE 'Hello%'; -- TRUE (matches any text starting with "Hello")
SELECT 'test@example.com' LIKE '%@%.com';  -- TRUE (matches pattern for emails ending with ".com")
```

---

## 3. Type Casting

Type casting converts one data type to another. In PostgreSQL, you can use either the `::` operator or the CAST function.

### Basic Type Casting

```sql
SELECT '123'::INTEGER;             -- Converts text to integer
SELECT CAST(123 AS TEXT);          -- Converts integer to text
SELECT 3.5::INTEGER;               -- Converts float to integer (results in 3)
```

### Casting Dates and Timestamps

```sql
SELECT '2024-11-02'::DATE;                   -- Text to Date
SELECT DATE '2024-11-02' + INTERVAL '1 day'; -- Adds one day to date
SELECT '2024-11-02 12:00:00'::TIMESTAMP;     -- Text to Timestamp
```

---

## 4. Ad Hoc Functions (Custom Functions)

You can create custom functions in PostgreSQL to perform specific tasks or calculations, even with conditional logic.

### Creating a Function to Calculate Leap Year

```sql
CREATE OR REPLACE FUNCTION is_leap_year(year INT) RETURNS BOOLEAN AS $$
BEGIN
    RETURN (year % 4 = 0 AND year % 100 <> 0) OR (year % 400 = 0);
END;
$$ LANGUAGE plpgsql;

-- Using the function
SELECT is_leap_year(2024); -- TRUE
SELECT is_leap_year(2023); -- FALSE
```

### A Function to Concatenate Name Fields

```sql
CREATE OR REPLACE FUNCTION full_name(first_name TEXT, last_name TEXT) RETURNS TEXT AS $$
BEGIN
    RETURN INITCAP(first_name || ' ' || last_name);
END;
$$ LANGUAGE plpgsql;

-- Using the function
SELECT full_name('john', 'doe');  -- John Doe
SELECT full_name('jane', 'smith'); -- Jane Smith
```

### Using a Function for Conditional Logic

This function returns a grade based on a score.

```sql
CREATE OR REPLACE FUNCTION grade(score INT) RETURNS TEXT AS $$
BEGIN
    IF score >= 90 THEN
        RETURN 'A';
    ELSIF score >= 80 THEN
        RETURN 'B';
    ELSIF score >= 70 THEN
        RETURN 'C';
    ELSE
        RETURN 'F';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Using the function
SELECT grade(85);  -- B
SELECT grade(73);  -- C
```

---

## 5. Practical Query Using All Concepts Together

Let's create a table of employees and query the data using some of the functions we've discussed.

### Step 1: Create the Table and Insert Data

```sql
CREATE TABLE employees (
    employee_id SERIAL PRIMARY KEY,
    first_name TEXT,
    last_name TEXT,
    birth_date DATE,
    hire_date TIMESTAMP
);

INSERT INTO employees (first_name, last_name, birth_date, hire_date)
VALUES
('Alice', 'Smith', '1980-02-15', '2005-08-01 09:00:00'),
('Bob', 'Johnson', '1990-07-10', '2015-05-22 08:30:00'),
('Carol', 'Williams', '1985-03-05', '2010-01-15 10:15:00');
```

### Step 2: Query Data Using Various Functions

Calculate the age of each employee:

```sql
SELECT first_name, last_name, AGE(birth_date) AS age FROM employees;
```

Concatenate full name:

```sql
SELECT full_name(first_name, last_name) AS full_name FROM employees;
```

Get year and month of hire:

```sql
SELECT first_name, last_name, EXTRACT(YEAR FROM hire_date) AS hire_year,
       EXTRACT(MONTH FROM hire_date) AS hire_month FROM employees;
```

Calculate time since hire and check if a leap year:

```sql
SELECT first_name, last_name,
       AGE(hire_date) AS time_since_hire,
       is_leap_year(EXTRACT(YEAR FROM birth_date)::INTEGER) AS birth_leap_year
FROM employees;
```

---

## 6. Additional Date Functions (DATE_ADD/DATE_DIFF Equivalents)

PostgreSQL doesn't have DATE_ADD and DATE_DIFF functions by those exact names, but you can accomplish the same functionality with INTERVAL, AGE, and simple date arithmetic.

### Date Addition (Equivalent to DATE_ADD)

```sql
-- Adding days
SELECT '2024-01-01'::DATE + INTERVAL '10 days';  -- Adds 10 days to date

-- Adding months
SELECT '2024-01-01'::DATE + INTERVAL '2 months'; -- Adds 2 months to date

-- Adding years
SELECT '2024-01-01'::DATE + INTERVAL '1 year';   -- Adds 1 year to date
```

### Date Difference (Equivalent to DATE_DIFF)

```sql
-- Simple date difference in days
SELECT '2024-11-02'::DATE - '2024-10-02'::DATE AS day_difference;

-- Using AGE to get years, months, and days
SELECT AGE('2024-11-02'::DATE, '2000-01-01'::DATE) AS age_difference;
```

### Extracting Specific Date Parts

```sql
SELECT EXTRACT(YEAR FROM '2024-11-02'::DATE) AS year_part;
SELECT EXTRACT(MONTH FROM '2024-11-02'::DATE) AS month_part;
SELECT EXTRACT(DAY FROM '2024-11-02'::DATE) AS day_part;
```

---

## 7. Additional String Manipulation Functions

### REPLACE – Replacing Parts of a String

The REPLACE function allows you to substitute occurrences of a substring within a string.

```sql
SELECT REPLACE('Hello World', 'World', 'PostgreSQL');
-- Output: Hello PostgreSQL
```

### POSITION – Finding a Substring's Position

The POSITION function returns the index of the first occurrence of a substring.

```sql
SELECT POSITION('SQL' IN 'PostgreSQL');  -- Returns 9
```

### TRIM, LTRIM, and RTRIM – Removing Whitespace or Specific Characters

```sql
-- Removing leading and trailing spaces
SELECT TRIM('  Hello PostgreSQL  ') AS trimmed;

-- Removing leading characters
SELECT LTRIM('***PostgreSQL***', '*') AS ltrimmed;

-- Removing trailing characters
SELECT RTRIM('***PostgreSQL***', '*') AS rtrimmed;
```

### SPLIT_PART – Splitting Strings by a Delimiter

The SPLIT_PART function extracts a specific part of a string that is split by a delimiter.

```sql
SELECT SPLIT_PART('john.doe@example.com', '@', 1) AS username;  -- john.doe
SELECT SPLIT_PART('john.doe@example.com', '@', 2) AS domain;    -- example.com
```

### LEFT, RIGHT, and REPEAT

```sql
SELECT LEFT('PostgreSQL', 4) AS left_part;         -- 'Post'
SELECT RIGHT('PostgreSQL', 3) AS right_part;       -- 'SQL'
SELECT REPEAT('Na', 3) AS repeated;                -- 'NaNaNa'
```

### REGEXP_REPLACE – Regular Expression Replacement

Powerful function for pattern-based replacements using regular expressions.

```sql
-- Replace any digit with an 'X'
SELECT REGEXP_REPLACE('Product Code: 12345', '[0-9]', 'X', 'g') AS replaced;
-- Output: Product Code: XXXXX

-- Replace all instances of "is" with "was" (case insensitive, word boundaries)
SELECT REGEXP_REPLACE('This is a test. Is it working?', '\bis\b', 'was', 'gi') AS case_insensitive;
-- Output: This was a test. Was it working?
```

---

## 8. Practical Query Using Combined Functions

Assume we have an employees table. Here are some advanced queries:

Calculate the time since the employee joined and format their names:

```sql
SELECT
    INITCAP(TRIM(first_name) || ' ' || TRIM(last_name)) AS full_name,
    AGE(hire_date) AS time_since_hire
FROM employees;
```

Generate usernames from emails and calculate years worked:

```sql
SELECT
    SPLIT_PART(email, '@', 1) AS username,
    EXTRACT(YEAR FROM AGE(hire_date)) AS years_worked
FROM employees;
```

Clean up product codes by masking digits:

```sql
SELECT
    REGEXP_REPLACE(product_code, '[0-9]', 'X', 'g') AS masked_code
FROM product_table;
```

These are foundational functions along with examples to get you started with advanced date handling and string manipulation in PostgreSQL!