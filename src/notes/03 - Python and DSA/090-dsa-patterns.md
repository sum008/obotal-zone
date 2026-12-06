---
type: study-topic
area: Data Engineering
topic: "DSA Patterns"
source_url: "https://chatgpt.com/share/69a858a2-4378-800b-b71f-1e6f58d250fe"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/03-python-and-dsa
---

# DSA Patterns

**Source:** https://chatgpt.com/share/69a858a2-4378-800b-b71f-1e6f58d250fe

---

Speed in DSA problems is rarely about typing fast code. It's about building a mental parser for problems. Think of it like how a compiler reads code: it doesn't admire the syntax, it immediately classifies structures. Skilled problem solvers do the same thing. When they read a problem, their brain quietly asks:

> "Which family of problems is this?"

You're already on the right path because you're making pattern notes (two pointers, sliding window, etc.). The trick is learning how to decode a problem statement efficiently.

Let's walk through the mental machinery.

## 1. First Decode the Goal (What is the output?)

Every problem secretly tells you its algorithmic family through the output type.

When reading a problem, ignore the story and focus on this:

**What exactly am I asked to compute?**

Typical categories:

| Output Type | Examples | Likely Patterns |
| --- | --- | --- |
| Count something | number of subarrays, number of pairs | prefix sum, hashmap, combinatorics |
| Maximum / Minimum | longest substring, max profit, smallest window | sliding window, DP, greedy |
| Find if something exists | can we reach, is there a path | graph traversal, BFS/DFS |
| Return combinations or subsets | - | backtracking |
| Process ranges | - | prefix sums / segment trees / binary search |

If you train yourself to identify output type first, you eliminate half the confusion instantly.

## 2. Identify the Data Structure Hidden in the Problem

Next question your brain should ask:

**What is the input structure?**

Because input structure strongly hints the algorithm.

| Input Structure | Likely Pattern |
| --- | --- |
| array / string | sliding window, two pointers |
| sorted array | binary search, two pointers |
| grid | BFS/DFS |
| tree | recursion / DFS |
| graph | BFS/DFS / shortest path |
| intervals | sorting + merge |
| large range queries | prefix sums |

Example: **825. Friends Of Appropriate Ages**

Input: `ages[i]`

Immediately: array, pair relationships, constraints

Your brain should whisper: *"Pairs problem… maybe sorting or two pointers."*

## 3. Look for Keywords That Trigger Patterns

Certain phrases are like algorithmic pheromones. They attract specific techniques.

### Sliding Window Signals
- subarray
- substring
- contiguous
- longest
- smallest window

Example: *longest substring with k distinct characters* → **SLIDING WINDOW**

### Two Pointer Signals
- pair
- two numbers
- sorted array
- remove duplicates
- palindrome

Example: *two numbers sum to target in sorted array* → **two pointers**

### Binary Search Signals
- minimize
- maximize
- smallest possible
- capacity
- kth element

Example: *minimum capacity to ship packages in D days* → **Binary search on answer**

### Graph Signals
- shortest path
- minimum steps
- transform word
- island
- connected

→ **BFS/DFS**

## 4. Translate the Story into Pure Math

Most problems hide the real logic behind storytelling.

Example:

Problem statement might say:

> Friends can send requests if age[B] <= age[A] and age[B] > 0.5 * age[A] + 7

This looks messy.

Translate it into math:

valid pair (A, B) if
age[B] > 0.5*age[A] + 7
age[B] <= age[A]

Now the problem becomes:

Count pairs satisfying inequalities.

That screams: **sort + two pointers**

## 5. Reduce the Problem to a Known Template

Every medium/hard problem usually reduces to something like:

- subarray problem
- pair counting
- range query
- knapsack
- graph traversal
- string matching

For example:

Original problem:
> Longest substring where vowels appear even number of times

Reduce it:
> prefix parity mask problem

Once reduced → solution becomes obvious.

## 6. The 30-Second Parsing Strategy

When you read a problem, do this mental checklist:

**Step 1** — What is the output?
- count, max/min, existence, combinations

**Step 2** — What is the input structure?
- array, graph, grid, string

**Step 3** — Any keywords triggering patterns?
- substring, pair, shortest path, capacity

**Step 4** — Constraints
- n ≤ 10^5 → O(n) or O(n log n)
- n ≤ 1000 → O(n²)
- n ≤ 20 → backtracking

**Step 5** — Can I map it to a known template?

## 7. Why Medium Problems Feel Hard to Parse

Acceptance rate <55% problems usually combine two patterns.

Example combinations:
- sliding window + hashmap
- binary search + greedy
- prefix sum + hashmap
- two pointers + sorting

Hard problems combine three ideas.

Example:
- prefix sum + bitmask + hashmap

That's exactly the solution you saw earlier.

## 8. The Real Skill: Pattern Exposure

Understanding problems quickly mostly comes from pattern memory.

The brain builds a library like this:

- subarray sum = k → prefix sum
- longest unique substring → sliding window
- pair sum sorted → two pointers
- kth smallest → heap or binary search

After solving ~300 problems, recognition becomes automatic.

Your brain literally starts predicting solutions mid-reading.

## 9. One Powerful Trick (Most People Don't Use)

When stuck understanding a problem:

**Write a tiny example yourself.**

Example:
```python
nums = [2,3,4]
target = 7
```

Then simulate manually.

Patterns often appear instantly.

The brain is far better at spotting structure in examples than in abstract descriptions.

## 10. What Competitive Programmers Actually Do

Most experienced solvers read a problem like this:

1. scan constraints
2. scan output requirement
3. identify pattern family
4. confirm with examples

The whole thing takes 20–40 seconds.

The story part is basically ignored.

---

## A Final Thought

The strange part of DSA training is this:

At first every problem feels unique.

After enough exposure, the illusion breaks.

You realize:

There are only about 20 real patterns in most interview problems.

Everything else is just costumes.

---

## The 25 Core DSA Patterns (Recognition Guide)

Think of LeetCode problems the way a biologist thinks about animals. At first everything looks like a different creature. Then you notice the bones underneath. Mammal. Reptile. Bird. The surface variety hides a small set of structural patterns.

Interview problems behave the same way. After enough exposure you realize there are maybe 20–25 core algorithmic species. Once you recognize the species, the implementation becomes mechanical.

Below is a practical pattern catalog you can keep in your DSA notes. The key idea is not memorizing solutions — it's recognizing trigger signals in the problem statement.

### 1. Two Pointers (Opposite Ends)

**Typical signals:**
- sorted array
- pair sum
- palindrome
- remove duplicates
- two numbers

**Mental model:** Two indices move toward each other to shrink the search space.

**Example problems:**
- Two Sum II
- Valid Palindrome
- Container With Most Water
- 3Sum

**Template idea:**
```python
l = 0
r = n-1

while l < r:
    if condition:
        move left
    else:
        move right
```

### 2. Two Pointers (Same Direction)

**Signals:**
- remove duplicates
- move zeroes
- partition array
- merge sorted arrays

**Mental model:** One pointer reads, the other writes.

**Example:**
- Remove Duplicates From Sorted Array
- Move Zeroes
- Sort Colors

### 3. Sliding Window (Fixed Size)

**Signals:**
- subarray of size k
- window size k
- average of subarray

**Mental model:** Window slides across array.

**Example:**
- Maximum Average Subarray
- Maximum Sum Subarray of Size K

**Template:**
```python
window_sum += nums[r]

if window too big:
    window_sum -= nums[l]
    l += 1
```

### 4. Sliding Window (Variable Size)

**Signals:**
- longest substring
- smallest window
- at most k
- no repeating characters

**Mental model:** Expand window until invalid, then shrink.

**Example:**
- Longest Substring Without Repeating Characters
- Minimum Window Substring
- Longest Repeating Character Replacement

### 5. Prefix Sum

**Signals:**
- subarray sum
- range sum
- number of subarrays

**Mental model:** `sum(l,r) = prefix[r] - prefix[l]`

**Example:**
- Subarray Sum Equals K
- Continuous Subarray Sum
- Range Sum Query

### 6. Prefix Sum + HashMap

This is extremely common.

**Signals:**
- count subarrays
- sum equals k
- equal 0 and 1
- balanced

**Example:**
- Subarray Sum = K
- Contiguous Array
- Longest Well Performing Interval

**Idea:** store prefix sums in hashmap

### 7. Binary Search (On Sorted Array)

**Signals:**
- sorted
- search
- first occurrence
- last occurrence

**Example:**
- Binary Search
- Search Insert Position
- Find First and Last Position

### 8. Binary Search on Answer

One of the most important interview tricks.

**Signals:**
- minimum possible
- maximize minimum
- capacity
- speed
- days needed

**Example:**
- Koko Eating Bananas
- Ship Packages Within D Days
- Split Array Largest Sum

**Mental idea:**
- guess answer
- check feasibility
- binary search

### 9. Fast and Slow Pointers

**Signals:**
- cycle
- linked list
- duplicate number

**Example:**
- Linked List Cycle
- Find Duplicate Number
- Happy Number

Floyd's cycle detection.

### 10. Monotonic Stack

**Signals:**
- next greater element
- previous smaller
- daily temperatures
- largest rectangle

**Example:**
- Daily Temperatures
- Next Greater Element
- Largest Rectangle in Histogram

**Mental idea:** maintain increasing/decreasing stack

### 11. Monotonic Queue

**Signals:**
- sliding window maximum
- window minimum

**Example:**
- Sliding Window Maximum

### 12. Heap / Priority Queue

**Signals:**
- top k
- kth largest
- merge k lists
- median

**Example:**
- Kth Largest Element
- Top K Frequent Elements
- Find Median from Data Stream

### 13. Greedy

**Signals:**
- minimum number
- maximum profit
- interval scheduling

**Example:**
- Jump Game
- Gas Station
- Activity Selection

**Mental model:** Take the locally optimal choice.

### 14. Intervals

**Signals:**
- overlapping intervals
- merge intervals
- meeting rooms

**Example:**
- Merge Intervals
- Insert Interval
- Meeting Rooms

Usually: sort by start → merge

### 15. Backtracking

**Signals:**
- generate all
- permutations
- subsets
- combinations

**Example:**
- Subsets
- Permutations
- Combination Sum
- N Queens

**Template:**
```
choose
recurse
undo
```

### 16. Dynamic Programming (1D)

**Signals:**
- maximum profit
- ways to reach
- minimum cost

**Example:**
- Climbing Stairs
- House Robber
- Coin Change

### 17. Dynamic Programming (2D)

**Signals:**
- two strings
- grid path
- edit distance

**Example:**
- Longest Common Subsequence
- Edit Distance
- Unique Paths

### 18. Bit Manipulation

**Signals:**
- XOR
- power of two
- single number
- parity

**Example:**
- Single Number
- Counting Bits

### 19. Bitmasking

**Signals:**
- even/odd state
- subset state
- small alphabet

**Example:**
- Longest Substring with Even Vowels
- Travelling Salesman

### 20. Graph BFS

**Signals:**
- shortest path
- minimum steps
- transform
- levels

**Example:**
- Word Ladder
- Rotting Oranges
- Shortest Path in Binary Matrix

### 21. Graph DFS

**Signals:**
- connected components
- cycle detection
- islands

**Example:**
- Number of Islands
- Course Schedule
- Clone Graph

### 22. Topological Sort

**Signals:**
- prerequisites
- dependencies
- course order

**Example:**
- Course Schedule
- Alien Dictionary

### 23. Union Find (Disjoint Set)

**Signals:**
- connected components
- merge sets
- redundant connection

**Example:**
- Number of Provinces
- Accounts Merge
- Redundant Connection

### 24. Trie

**Signals:**
- dictionary
- prefix search
- autocomplete

**Example:**
- Implement Trie
- Word Search II
- Replace Words

### 25. Segment Tree / Fenwick Tree

**Signals:**
- range query
- many updates
- large queries

**Example:**
- Range Sum Query
- Count of Smaller Numbers After Self

---

## The Real Trick (Pattern Hierarchy)

Most medium problems are combinations.

Examples:
- sliding window + hashmap
- prefix sum + hashmap
- binary search + greedy
- two pointers + sorting

Hard problems combine 3 patterns.

Example:
- prefix sum + bitmask + hashmap

Which is exactly the strange solution you saw earlier.

---

## A Mental Shortcut That Competitive Programmers Use

Before reading the full problem they scan constraints first.

- n ≤ 20       → backtracking
- n ≤ 1000     → O(n²)
- n ≤ 10^5     → O(n log n) or O(n)

Constraints silently eliminate 80% of possible solutions.

---

## One Last Truth About DSA Speed

Your brain gets fast only after seeing the same pattern dozens of times.

Rough milestones many engineers report:

- 50 problems   → confusion
- 150 problems  → patterns start appearing
- 300 problems  → recognition becomes fast
- 500 problems  → intuition becomes automatic

The brain literally builds a pattern index.

---

## Next Step: DSA Pattern Decision Tree

A flowchart that tells you which algorithm to try when you read a problem. That tool alone can cut problem-understanding time in half.