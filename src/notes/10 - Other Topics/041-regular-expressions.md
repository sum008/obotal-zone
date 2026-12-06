---
type: study-topic
area: Data Engineering
topic: "Regular Expressions"
source_url: "https://chatgpt.com/share/6730f249-93f0-8001-bd58-de63eae466ef"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/10-other-topics
---

# Regular Expressions

**Source:** https://chatgpt.com/share/6730f249-93f0-8001-bd58-de63eae466ef

---

## Overview

Regular expressions (regex or regexp) are patterns used to match strings (pieces of text) in a flexible and powerful way. They function like specialized search-and-replace tools that can find, identify, or transform parts of text based on defined rules.

This guide walks through the core components of regex step by step with intuitive analogies and detailed examples.

---

## 1. Literal Characters – Finding Exact Matches

Literal characters in regex match exact text sequences.

**Example:**

```text
Text: "I saw a cat sitting on the mat."
Regex: cat
Matches: cat
```

The pattern `cat` finds and matches the exact word "cat". Searching for `dog` would yield no matches unless "dog" appears in the text.

---

## 2. Metacharacters – Adding Flexibility to Patterns

Metacharacters are special symbols that add flexibility to regex patterns.

### 2.1 Dot (.) – Match Any Single Character

The dot (`.`) matches any single character except a newline.

**Example:**

```text
Text: "The cat sat on a cot."
Regex: c.t
Matches: cat, cot
```

The pattern `c.t` matches "cat" and "cot" because the dot represents any single character between `c` and `t`.

### 2.2 Character Classes ([]) – Match One Out of Several Characters

Character classes define a set of acceptable characters for a single position, enclosed in square brackets.

**Example:**

```text
Text: "I have a bat, a cat, and a rat."
Regex: [bcr]at
Matches: bat, cat, rat
```

The pattern `[bcr]at` matches "bat", "cat", and "rat" because `[bcr]` allows `b`, `c`, or `r` before `at`.

### 2.3 Ranges in Character Classes ([a-z])

Ranges simplify character classes by specifying continuous character ranges.

**Example:**

```text
Text: "The quick brown fox."
Regex: [a-f]
Matches: a, b, c, e, f
```

The pattern `[a-f]` matches any single letter from `a` to `f`. It does not match `q` or `x` as they fall outside the range.

---

## 3. Quantifiers – Controlling the Number of Matches

Quantifiers specify how many times a preceding element can repeat.

### 3.1 Asterisk (*) – Match Zero or More Times

The `*` quantifier matches the preceding element zero or more times.

**Example:**

```text
Text: "Mississippi"
Regex: Mis*is*ippi
Matches: Mississippi
```

Here `s*` means "any number of s", so `Mis*is*ippi` matches "Mississippi" with multiple `s` characters.

### 3.2 Plus (+) – Match One or More Times

The `+` quantifier requires at least one occurrence of the preceding element.

**Example:**

```text
Text: "Mississippi"
Regex: Mis+is+ippi
Matches: Mississippi
```

Here `s+` means "one or more s", matching "Mississippi" but would not match if only one `s` appeared in the second occurrence.

### 3.3 Question Mark (?) – Match Zero or One Time

The `?` quantifier makes the preceding element optional.

**Example:**

```text
Text: "color, colour"
Regex: colou?r
Matches: color, colour
```

In `colou?r`, the `u?` makes `u` optional, matching both "color" and "colour".

---

## 4. Anchors – Specifying Positions in Text

Anchors assert position within the text (start or end of line).

### 4.1 Caret (^) – Start of a Line

The `^` anchor asserts the match must occur at the beginning of a line or string.

**Example:**

```text
Text: "cat\nbat"
Regex: ^cat
Matches: cat
```

`^cat` only matches "cat" at the start of a line, not "bat".

### 4.2 Dollar Sign ($) – End of a Line

The `$` anchor asserts the match must occur at the end of a line.

**Example:**

```text
Text: "I see a cat\ncat is cute"
Regex: cat$
Matches: cat (at the end of the second line)
```

`cat$` matches "cat" only at the end of a line.

---

## 5. Grouping and Capturing (())

Parentheses group pattern parts and enable capturing, treating each group as a separate match.

**Example:**

```text
Text: "I have 3 cats and 4 dogs."
Regex: (\d+) (cats|dogs)
Matches: 3 cats, 4 dogs
```

- `\d+` captures one or more digits ("3" and "4")
- `(cats|dogs)` matches either "cats" or "dogs"

---

## 6. Escaping Special Characters (\)

Special regex characters (`.`, `*`, `?`, `+`, `[`, `]`, `(`, `)`, etc.) must be escaped with a backslash (`\`) to match them literally.

**Example:**

```text
Text: "I paid $100."
Regex: \$100
Matches: $100
```

`\$100` matches "$100" because the `$` is escaped as a literal dollar sign.

---

## Summary of Common Regex Patterns

| Pattern | Explanation | Example |
|---------|-------------|---------|
| `.` | Any single character except newline | `c.t` matches "cat" |
| `[abc]` | Any one of a, b, or c | `[bcr]at` matches "bat", "cat", "rat" |
| `[a-z]` | Any lowercase letter | `[a-f]` matches "a", "b", "c", etc. |
| `*` | Zero or more of preceding element | `ba*` matches "b", "ba", "baa" |
| `+` | One or more of preceding element | `ba+` matches "ba", "baa" |
| `?` | Zero or one of preceding element | `colou?r` matches "color" or "colour" |
| `^` | Start of a line | `^cat` matches "cat" at beginning |
| `$` | End of a line | `cat$` matches "cat" at end |
| `( )` | Groups patterns, allows capturing | `(\d+) cats` captures numbers |
| `\` | Escape special character | `\$100` matches "$100" |

---

## Regex Challenge: Match Words Starting with Capital Letter

**Challenge:** Write a pattern to find any word that starts with a capital letter followed by lowercase letters.

**Solution:**

```regex
[A-Z][a-z]*
```

**Explanation:**

- `[A-Z]` matches a single capital letter (A–Z)
- `[a-z]*` matches zero or more lowercase letters (a–z) following the capital letter

**Example in Context:**

```text
Text: "Alice went to New York City with her friend Bob."
Regex Pattern: [A-Z][a-z]*
Matches: Alice, New, York, City, Bob
```

Each word starts with a capital letter followed by lowercase letters, fitting the pattern.

**Note:** To match only at the beginning of each line, add the `^` anchor: `^[A-Z][a-z]*`

---

## Matching N Number of Characters

Use curly braces `{n}` to specify exact or ranged character counts.

### Basic Syntax

- `x{n}`: Matches exactly `n` occurrences of `x`
- `x{n,}`: Matches `n` or more occurrences of `x`
- `x{n,m}`: Matches between `n` and `m` occurrences of `x`

### Examples

**Example 1: Exactly n Characters**

```text
Pattern: \d{5}
Text: "My zip code is 12345 and my friend's zip is 67890."
Matches: 12345, 67890
```

**Example 2: At Least n Characters**

```text
Pattern: \d{5,}
Text: "My zip code is 1234567 and another code is 12345."
Matches: 1234567, 12345
```

**Example 3: Between n and m Characters**

```text
Pattern: [a-z]{2,4}
Text: "I met Ann, Lucy, and Tom."
Matches: Ann, Lucy, Tom
```

**Practical Example: Fixed-Length Code**

```text
Pattern: [A-Z]{3}\d{4}
Text: "The codes are ABC1234 and XYZ5678."
Matches: ABC1234, XYZ5678
```

- `[A-Z]{3}` matches exactly 3 uppercase letters
- `\d{4}` matches exactly 4 digits

### Curly Brace Usage Summary

| Pattern | Explanation | Example Match |
|---------|-------------|---------------|
| `x{n}` | Exactly n occurrences | `\d{5}` matches 12345 |
| `x{n,}` | At least n occurrences | `\d{3,}` matches 123456 |
| `x{n,m}` | Between n and m occurrences | `[a-z]{2,4}` matches "cat" |

---

## Common Proposed Solutions Analysis

### Solution 1: `^[A-Z]{1}[a-z]*`

- `^[A-Z]{1}` matches exactly one uppercase letter at line start
- `[a-z]*` matches zero or more lowercase letters following
- **Limitation:** Only matches capitalized words at line beginning (due to `^` anchor). Won't match "New" or "York" mid-line.

### Solution 2: `(^[A-Z]{1})([a-z])`

- `(^[A-Z]{1})` matches one uppercase letter at line start
- `([a-z])` matches exactly one lowercase letter
- **Limitation:** Overly restrictive—only matches two-letter words (e.g., "An" but not "Alice", "New", "York").

### Recommended Pattern

For matching capitalized words of any length anywhere in text:

```regex
[A-Z][a-z]*
```

To restrict to line beginnings only:

```regex
^[A-Z][a-z]*
```

---

## Advanced Regex Concepts

### 1. Lookahead and Lookbehind Assertions (Lookarounds)

Lookarounds match patterns based on what precedes or follows, without including those patterns in the match.

#### 1.1 Positive Lookahead `(?=...)`

Asserts a match must be followed by another pattern.

```regex
apple(?= pie)
```

```text
Text: "I love apple pie and apple tart."
Matches: "apple" in "apple pie" only
```

#### 1.2 Negative Lookahead `(?!...)`

Asserts a match must NOT be followed by another pattern.

```regex
apple(?! pie)
```

```text
Text: "I love apple pie and apple tart."
Matches: "apple" in "apple tart" only
```

#### 1.3 Positive Lookbehind `(?<=...)`

Asserts a match must be preceded by another pattern.

```regex
(?<=apple )pie
```

```text
Text: "I love apple pie and peach pie."
Matches: "pie" in "apple pie" only
```

#### 1.4 Negative Lookbehind `(?<!...)`

Asserts a match must NOT be preceded by another pattern.

```regex
(?<!apple )pie
```

```text
Text: "I love apple pie and peach pie."
Matches: "pie" in "peach pie" only
```

### 2. Non-Capturing Groups `(?:...)`

Group patterns without capturing for later use.

```regex
(?:apple|orange) juice
```

```text
Text: "I like apple juice and orange juice."
Matches: "apple juice" and "orange juice" (without saving "apple" or "orange" separately)
```

### 3. Greedy vs. Lazy Quantifiers

Quantifiers (`*`, `+`, `{n,m}`) are greedy by default (match as much as possible). Add `?` to make them lazy (match as little as possible).

**Greedy:**
```regex
<a.*>
```
Matches entire `<a href="link">Text</a>` (consumes everything to last `>`)

**Lazy:**
```regex
<a.*?>
```
Matches only `<a href="link">` (stops at first `>`)

### 4. Escape Sequences for Special Character Classes

| Sequence | Matches |
|----------|---------|
| `\d` | Any digit (0-9) |
| `\D` | Any non-digit |
| `\w` | Any word character (alphanumeric + underscore) |
| `\W` | Any non-word character |
| `\s` | Any whitespace (space, tab, newline) |
| `\S` | Any non-whitespace |

**Example:**
```regex
\d{3}-\d{2}-\d{4}
```
Matches U.S. Social Security number format (e.g., `123-45-6789`).

### 5. Word Boundary Anchor (\b)

`\b` matches at word boundaries, ensuring whole-word matches.

```regex
\bcat\b
```

```text
Text: "The cat is scattered."
Matches: "cat" as standalone word (not in "scattered")
```

### 6. Alternation (|) – Matching Multiple Patterns

The `|` operator matches one of several alternatives.

```regex
apple|orange
```

```text
Text: "I have an apple and an orange."
Matches: "apple" and "orange"
```

---

## Complex Example: U.S. Phone Number Formats

Match phone numbers in multiple formats:
- `(123) 456-7890`
- `123-456-7890`
- `123.456.7890`
- `1234567890`

**Pattern:**
```regex
\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}
```

**Breakdown:**
- `\(?\d{3}\)?` – Optional area code in parentheses or just 3 digits
- `[-.\s]?` – Optional separator (dash, dot, or space)
- `\d{3}` – Next 3 digits
- `[-.\s]?` – Optional separator
- `\d{4}` – Last 4 digits

**Test:**
```text
Text: "My numbers are (123) 456-7890, 123-456-7890, 123.456.7890, and 1234567890."
Matches: All four formats
```

---

## Advanced Patterns Reference Table

| Pattern | Meaning |
|---------|---------|
| `(?=...)` | Positive lookahead |
| `(?!...)` | Negative lookahead |
| `(?<=...)` | Positive lookbehind |
| `(?<!...)` | Negative lookbehind |
| `(?:...)` | Non-capturing group |
| `x*?` | Lazy version of `*` (match as little as possible) |
| `\bword\b` | Match "word" as whole word |
| `a\|b` | Match "a" or "b" |

---

## Final Thoughts

Mastering these regex concepts enables construction of highly flexible and specific patterns for complex text-matching tasks. With practice, you'll be well-equipped to handle virtually any string-matching challenge using regular expressions.