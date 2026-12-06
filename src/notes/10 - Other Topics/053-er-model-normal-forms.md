---
type: study-topic
area: Data Engineering
topic: "ER Model & Normal Forms"
source_url: "https://chatgpt.com/share/6777ab33-f2c8-800b-98d8-cca07356d63d"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/10-other-topics
---

# ER Model & Normal Forms

**Source:** https://chatgpt.com/share/6777ab33-f2c8-800b-98d8-cca07356d63d

---

## Part 1: ER Modeling (Entity-Relationship Modeling)

### What is ER Modeling?

ER modeling is like creating a blueprint for a database. Instead of products in a warehouse, we're organizing data entities. The blueprint shows how different "things" (called **entities**) relate to one another, enabling logical database design.

### Components of ER Modeling

| Component | Description | Example |
|-----------|-------------|---------|
| **Entities** | Main "objects" or "things" in the system | Books, Authors, Members in a library |
| **Attributes** | Details or properties about an entity | For Book: Title, Author, ISBN, Publish Year |
| **Relationships** | Connections between entities | Member "borrows" Book |
| **Primary Key** | Unique identifier for each entity | ISBN for Book |
| **Foreign Key** | Links one entity to another | AuthorID in Book table → Author table |

### Visual Representation

- **Entities** = Boxes
- **Relationships** = Diamonds connecting boxes
- **Attributes** = Ovals linked to boxes

---

## Part 2: Normalization and Its Forms

Normalization progressively refines database structure to eliminate redundancy and clutter—like organizing a warehouse so supplier addresses are stored once and referenced, not repeated.

### Why Normalize?

**Without normalization:** Supplier address repeated next to every product they supply  
**With normalization:** Supplier address stored once, referenced elsewhere

This reduces duplication and simplifies updates.

---

### 1NF (First Normal Form): Atomic Data

**Goal:** Ensure every data piece is atomic (indivisible) in its simplest form.

**Rules:**
- Each column contains a single value (no lists or sets)
- Each row is unique

**Example - Violates 1NF:**
| OrderID | Products |
|---------|----------|
| 1 | Laptop, Mouse |

**Fixed (1NF compliant):**
| OrderID | Product |
|---------|---------|
| 1 | Laptop |
| 1 | Mouse |

---

### 2NF (Second Normal Form): Eliminate Partial Dependencies

**Goal:** All non-primary-key attributes depend on the **entire** primary key.

**Problem in 1NF:** With composite primary keys, some columns may depend on only part of the key.

**Example (1NF table):**
| StudentID | Course | Instructor | InstructorEmail |
|-----------|--------|------------|-----------------|
| 101 | CS101 | Dr. Smith | smith@uni.edu |

**Issue:** `Instructor` and `InstructorEmail` depend only on `Course`, not on `(StudentID + Course)`.

**Fix - Split tables:**

**Student-Course Table:**
| StudentID | Course |
|-----------|--------|
| 101 | CS101 |

**Course-Instructor Table:**
| Course | Instructor | InstructorEmail |
|--------|------------|-----------------|
| CS101 | Dr. Smith | smith@uni.edu |

---

### 3NF (Third Normal Form): Eliminate Transitive Dependencies

**Goal:** Non-primary-key attributes must not depend on other non-primary-key attributes.

**Example (2NF table):**
| StudentID | Course | Instructor | Department |
|-----------|--------|------------|------------|
| 101 | CS101 | Dr. Smith | Computer Science |

**Issue:** `Department` depends on `Instructor`, not directly on `(StudentID + Course)` — transitive dependency.

**Fix - Split tables:**

**Student-Course Table:**
| StudentID | Course | Instructor |
|-----------|--------|------------|
| 101 | CS101 | Dr. Smith |

**Instructor-Department Table:**
| Instructor | Department |
|------------|------------|
| Dr. Smith | Computer Science |

---

### BCNF (Boyce-Codd Normal Form): Strict 3NF

**Goal:** Every determinant (column determining other columns) must be a candidate key.

**Example:**
| Teacher | Subject | Classroom |
|---------|---------|-----------|
| Dr. Smith | Math | Room 101 |

**Issue:** `Classroom` determines `Subject`, but `Classroom` isn't a candidate key.

**Fix - Split tables:**

**Teacher-Subject Table:**
| Teacher | Subject |
|---------|---------|
| Dr. Smith | Math |

**Classroom-Subject Table:**
| Classroom | Subject |
|-----------|---------|
| Room 101 | Math |

---

### Summary of Normal Forms

| Normal Form | Rule |
|-------------|------|
| 1NF | Data is atomic, no repeating groups |
| 2NF | Eliminate partial dependencies |
| 3NF | Eliminate transitive dependencies |
| BCNF | Every determinant is a candidate key |

---

## Prerequisites: Keys and Dependencies

### 1. Primary Key
Unique identifier for each row—like a name tag at a party.

**Example:**
| ISBN (PK) | Title | Author |
|-----------|-------|--------|
| 978-123456 | Book A | Author X |

Rules: Unique per row, no null values.

### 2. Foreign Key
Pointer linking one table to another, maintaining relationships.

**Example:**
- **Books Table:** `AuthorID` (FK) → points to **Authors Table:** `AuthorID` (PK)

### 3. Composite Key
Two or more columns combined as primary key when one column isn't enough.

**Example:**
| StudentID | CourseID | Grade |
|-----------|----------|-------|
| 101 | CS101 | A |

Neither `StudentID` nor `CourseID` alone is unique → `(StudentID, CourseID)` is composite key.

### 4. Candidate Key
Any column (or set) that could serve as primary key.

**Example:** In Books table, both `ISBN` and hypothetical `BookID` could uniquely identify rows. Both are candidate keys; one chosen as primary.

### 5. Dependency Types

| Type | Definition | Example |
|------|------------|---------|
| **Functional Dependency** | Column A determines column B (A → B) | `AuthorID → Name` |
| **Partial Dependency** | Column depends on part of composite key | `ActivityName` depends only on `ActivityID` in `(MembershipID, ActivityID)` |
| **Transitive Dependency** | Column depends indirectly through another | `StudentID → Major → Department` |

### 6. Relationship Types

| Type | Description | Example |
|------|-------------|---------|
| One-to-One | Each row links to exactly one row in other table | Person ↔ Passport |
| One-to-Many | One row links to multiple rows in other table | Author ↔ Books |
| Many-to-Many | Rows in both tables link to multiple in other | Students ↔ Courses |

---

## Deep Dive: Functional, Partial, and Transitive Dependencies

### 1. Functional Dependency

**Definition:** Column A uniquely determines column B (cause → effect). If you know A, you know B with 100% certainty.

**Analogy:** Library Book ID → Book Title. ID "123" always means "Harry Potter".

**Notation:** `A → B` means A functionally determines B.

**Example:**
| BookID | Title | Author |
|--------|-------|--------|
| 123 | Harry Potter | J.K. Rowling |
| 456 | The Hobbit | J.R.R. Tolkien |

- `BookID → Title`
- `BookID → Author`

---

### 2. Partial Dependency

**Definition:** Column depends on part of a composite key, not the whole key. Only occurs with composite keys.

**Analogy:** Gym membership with composite key `(MembershipID, ActivityID)`. Activity Name depends only on `ActivityID`.

**Example:**
| MembershipID | ActivityID | ActivityName |
|--------------|------------|--------------|
| 1 | 101 | Yoga |
| 2 | 102 | Zumba |

- Composite key: `(MembershipID, ActivityID)`
- `ActivityName` depends only on `ActivityID` → partial dependency

**Problem:** Redundancy—activity names repeated across memberships.

**Solution:** Split into Membership table and Activity table.

---

### 3. Transitive Dependency

**Definition:** Column depends on another column indirectly through a third column (A → B → C, so A → C transitively).

**Analogy:** Student ID → Major → Department. Student ID indirectly determines Department.

**Example:**
| StudentID | Major | Department |
|-----------|-------|------------|
| 1 | Biology | Science |
| 2 | History | Humanities |

- `StudentID → Major`
- `Major → Department`
- `StudentID → Department` (transitive)

**Problem:** Updating department requires updating all students with that major.

**Solution:** Split into Student-Major table and Major-Department table.

---

## Summary of Dependencies

| Dependency Type | What Happens | When Occurs | Solution |
|-----------------|--------------|-------------|----------|
| Functional | One column uniquely determines another | Natural (not inherently problematic) | Ensure proper primary keys |
| Partial | Column depends on part of composite key | 1NF/2NF with composite keys | Break tables |
| Transitive | Column depends indirectly through another | 2NF/3NF with extra relationships | Break tables |

---

## Check Your Understanding

1. **Functional vs. Transitive:** Functional is direct (A → B); transitive is indirect (A → B → C).
2. **Composite key in partial dependency example:** `(MembershipID, ActivityID)`
3. **Practice:** Try identifying dependencies in your own schema designs!