---
type: study-topic
area: Data Engineering
topic: "Python Set Operations"
source_url: "https://chatgpt.com/share/672997c4-03b8-8001-b40c-6bf744a16114"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/03-python-and-dsa
---

# Python Set Operations

**Source:** https://chatgpt.com/share/672997c4-03b8-8001-b40c-6bf744a16114

---

Examples using Python sets and lists to illustrate scenarios like union, intersection, and differences between two collections. Sets are particularly well-suited for operations involving uniqueness and relationships between collections.

## Sample Data

```python
set_a = {1, 2, 3, 4}
set_b = {3, 4, 5, 6}

list_a = [1, 2, 3, 4]
list_b = [3, 4, 5, 6]
```

---

## 1. Union (Combining All Unique Elements)

**Using Sets**
```python
union_set = set_a | set_b
# Output: {1, 2, 3, 4, 5, 6}
```

**Using Lists**
```python
union_list = list(set(list_a + list_b))
# Output: [1, 2, 3, 4, 5, 6]
```

---

## 2. Intersection (Common Elements)

**Using Sets**
```python
intersection_set = set_a & set_b
# Output: {3, 4}
```

**Using Lists**
```python
intersection_list = list(set(list_a) & set(list_b))
# Output: [3, 4]
```

---

## 3. Only in Left (Elements Only in the First Collection)

**Using Sets**
```python
only_in_left_set = set_a - set_b
# Output: {1, 2}
```

**Using Lists**
```python
only_in_left_list = list(set(list_a) - set(list_b))
# Output: [1, 2]
```

---

## 4. Only in Right (Elements Only in the Second Collection)

**Using Sets**
```python
only_in_right_set = set_b - set_a
# Output: {5, 6}
```

**Using Lists**
```python
only_in_right_list = list(set(list_b) - set(list_a))
# Output: [5, 6]
```

---

## 5. Symmetric Difference (Elements Unique to Each Collection)

**Using Sets**
```python
symmetric_difference_set = set_a ^ set_b
# Output: {1, 2, 5, 6}
```

**Using Lists**
```python
symmetric_difference_list = list(set(list_a) ^ set(list_b))
# Output: [1, 2, 5, 6]
```

---

## 6. Non-Common Elements (Union of Only Left and Only Right)

**Using Sets**
```python
non_common_set = (set_a - set_b) | (set_b - set_a)
# Output: {1, 2, 5, 6}
```

**Using Lists**
```python
non_common_list = list((set(list_a) - set(list_b)) | (set(list_b) - set(list_a)))
# Output: [1, 2, 5, 6]
```

---

## Summary Table

| Operation | Set Syntax | List Syntax |
| --- | --- | --- |
| Union | `set_a | set_b` | `list(set(list_a + list_b))` |
| Intersection | `set_a & set_b` | `list(set(list_a) & set(list_b))` |
| Only in Left | `set_a - set_b` | `list(set(list_a) - set(list_b))` |
| Only in Right | `set_b - set_a` | `list(set(list_b) - set(list_a))` |
| Symmetric Difference | `set_a ^ set_b` | `list(set(list_a) ^ set(list_b))` |
| Non-Common (Unique) | `(set_a - set_b) | (set_b - set_a)` | `list((set(list_a) - set(list_b)) | (set(list_b) - set(list_a)))` |

---

## Consolidated Code

```python
# Sample Data
set_a = {1, 2, 3, 4}
set_b = {3, 4, 5, 6}

list_a = [1, 2, 3, 4]
list_b = [3, 4, 5, 6]

# 1. Union (All unique elements from both collections)
union_set = set_a | set_b
print("Union of sets:", union_set)
# Output: {1, 2, 3, 4, 5, 6}

union_list = list(set(list_a + list_b))
print("Union of lists:", union_list)
# Output: [1, 2, 3, 4, 5, 6]

# 2. Intersection (Common elements in both collections)
intersection_set = set_a & set_b
print("Intersection of sets:", intersection_set)
# Output: {3, 4}

intersection_list = list(set(list_a) & set(list_b))
print("Intersection of lists:", intersection_list)
# Output: [3, 4]

# 3. Only in Left (Elements only in the first collection)
only_in_left_set = set_a - set_b
print("Only in left (set):", only_in_left_set)
# Output: {1, 2}

only_in_left_list = list(set(list_a) - set(list_b))
print("Only in left (list):", only_in_left_list)
# Output: [1, 2]

# 4. Only in Right (Elements only in the second collection)
only_in_right_set = set_b - set_a
print("Only in right (set):", only_in_right_set)
# Output: {5, 6}

only_in_right_list = list(set(list_b) - set(list_a))
print("Only in right (list):", only_in_right_list)
# Output: [5, 6]

# 5. Symmetric Difference (Elements unique to each collection, excluding common elements)
symmetric_difference_set = set_a ^ set_b
print("Symmetric difference (set):", symmetric_difference_set)
# Output: {1, 2, 5, 6}

symmetric_difference_list = list(set(list_a) ^ set(list_b))
print("Symmetric difference (list):", symmetric_difference_list)
# Output: [1, 2, 5, 6]

# 6. Non-Common Elements (Union of Only Left and Only Right)
non_common_set = (set_a - set_b) | (set_b - set_a)
print("Non-common elements (set):", non_common_set)
# Output: {1, 2, 5, 6}

non_common_list = list((set(list_a) - set(list_b)) | (set(list_b) - set(list_a)))
print("Non-common elements (list):", non_common_list)
# Output: [1, 2, 5, 6]
```

---

## Note: Symmetric Difference vs Non-Common Elements

Both expressions yield the same result:

```python
symmetric_difference_set = set_a ^ set_b
non_common_set = (set_a - set_b) | (set_b - set_a)
```

The `^` operator is shorthand for symmetric difference. For simplicity and readability, prefer `set_a ^ set_b`.