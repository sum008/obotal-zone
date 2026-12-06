---
type: study-topic
area: Streaming
topic: "Windowing by Time"
source_status: "user-supplied source; extracted and formatted"
tags:
  - data-engineering/study-note
  - data-engineering/11-streaming-and-event-processing
---

# Windowing by Time

> Event time and processing time answer different questions and lead to different window results.

**Related subject:** [[Streaming and Event Processing]] · [[Data Engineering Home]]

## Visual map

```mermaid
flowchart LR
 A[Event occurs] --> B[Event time timestamp]
 A --> C[Event arrives]
 C --> D[Processing time timestamp]
 B --> E[Event-time windows]
 D --> F[Processing-time windows]
 E --> G[Results reflect when event happened]
 F --> H[Results reflect when system observed it]
```

## Event time versus processing time

| Dimension | Event time | Processing time |
|---|---|---|
| Meaning | When the event actually occurred | When the processing system observed/processed it |
| Timestamp source | Usually event payload/source system | Runtime clock of processing system |
| Sensitive to late arrival | Yes; late events may revise or miss results depending on policy | Less sensitive to event lateness |
| Best for | Business-time correctness and historical event analysis | Operational latency and simple real-time processing |
| Challenge | Requires handling out-of-order/late data, watermarks and triggers | Results can vary with ingestion delays and system load |

### Why the distinction matters

An event can happen at 12:00 but arrive at 12:08. Event-time windows place it according to 12:00; processing-time windows place it according to when it is processed. The same stream can therefore produce different aggregates under the two models.


## Detailed explanation and examples

The section below preserves the supplied explanation in full, with formatting normalized for easier reading. It may include repeated examples or follow-up questions from the original conversation; these are retained rather than summarized away.

Windowing by Time

can you explain me windowing by processing time and windowing

by event time from page 40 to 46 in details with proper example

Now we’re in the good stuff. Pages 40–46 are where the philosophical fork in the road becomes

painfully practical: do you group data by when it happened, or by when you saw it?

That tiny choice changes everything.

Let’s walk through it carefully, using the same mental model the book uses: events plotted on an X-axis

(event time) and Y-axis (processing time).

First: What Are We Even Windowing?

### You have events like this (simplified from the book’s running example):

Event | Event Time | Processing Time | Score

A | 12:00:26 | 12:05:19 | 5

B | 12:01:26 | 12:08:19 | 9

C | 12:02:26 | 12:05:39 | 7

…

Notice something dangerous: processing time ≠ event time.

Events don’t arrive in order.

That mismatch is the whole reason windowing gets interesting.

WINDOWING BY PROCESSING TIME

Let’s start with the rebellious one.

Processing-time windowing groups data based on when the system observes it.

### So instead of asking:

“When did this event happen?”

### You ask:

“When did this machine see it?”

Windowing by Time

```text
From the book (Processing-Time Windows section): this approach is useful for monitoring-type use
```

streaming-systems-the-what-wher…

cases .

Example: Monitoring QPS (queries per second).

You don’t care when the user clicked.

You care when your server is being hammered.

### So suppose we define 2-minute processing-time windows:

Window 1: 12:05–12:07 (processing time)

Window 2: 12:07–12:09

Window 3: 12:09–12:11

Now imagine two possible arrival orders of the exact same events.

### Case 1 (Original arrival order):

5, 7 arrive around 12:05–12:06

### 9 arrives around 12:08

### Case 2 (Shifted arrival order):

### 9 arrives earlier

### 5 arrives later

Same events.

Same event times.

Different arrival order.

Processing-time windows will produce different totals.

The book explicitly demonstrates this with two different observation orders and shows the window

streaming-systems-the-what-wher…

outputs differ: 12, 18, 18 in one case vs 7, 36, 5 in another .

### That is the key weakness:

Processing-time window contents depend on arrival order.

If network latency shifts events, your results shift.

### In other words:

Processing-time windows reflect “reality as observed,” not “reality as it happened.”

### That’s fine for:

Monitoring system load

Detecting outages

Observability metrics

### It is disastrous for:

Windowing by Time

Billing

Fraud detection

Behavioral analytics

Anything historical

The book gives the mobile offline example: if a device uploads data hours later, processing-time

streaming-systems-the-what-wher…

windows mix old and new data arbitrarily .

Now you are measuring upload patterns, not user behavior.

That’s a subtle but devastating difference.

Two Ways Processing-Time Windowing Is Implemented (Book Detail)

### The book explains two ways to achieve processing-time semantics:

### 1. Using triggers over a global event-time window

streaming-systems-the-what-wher…

### 2. Using ingress time as event time

Let’s break both down.

### 1. Processing-Time via Triggers

### You:

Use a global window (ignore event time)

Fire every N minutes in processing time

Discard previous panes

streaming-systems-the-what-wher…

Code example (from book)

### :

Repeatedly(AlignedDelay(ONE_MINUTE))

.discardingFiredPanes()

What’s happening?

You’re slicing the infinite global window into processing-time snapshots.

Each firing behaves like a processing-time window.

### Critical property:

Each stage in a multistage pipeline can slice differently.

So data might land in Window N in one stage,

streaming-systems-the-what-wher…

but in Window N+1 in the next stage .

Windowing by Time

That’s messy.

### 2. Processing-Time via Ingress Time

Here’s the clever trick.

When a record arrives, you overwrite its event time with its arrival time.

Now event time = processing time.

streaming-systems-the-what-wher…

Then you just use normal event-time windowing .

### This allows:

Perfect watermark

One firing per window

Clean semantics

But you’ve erased history.

You destroyed when the event actually happened.

You replaced reality with “time observed.”

It behaves identically to processing-time triggers (same outputs 12, 18, 18 vs 7, 36, 5)

streaming-systems-the-what-wher…

.

WINDOWING BY EVENT TIME

Now the gold standard.

Event-time windowing groups data by when the events actually happened.

If an event occurred at 12:01, it goes in the 12:00–12:02 window.

Even if it arrives at 12:09.

streaming-systems-the-what-wher…

The book calls event-time windowing the gold standard .

### Let’s apply fixed 2-minute windows based on event time:

Window 1: 12:00–12:02

Window 2: 12:02–12:04

Window 3: 12:04–12:06

Window 4: 12:06–12:08

Now here’s the magic.

Windowing by Time

Even if events arrive in different processing-time orders…

The final window totals remain identical.

### The book demonstrates this explicitly:

Over two different processing-time orderings, the final results for the four event-time windows remain

streaming-systems-the-what-wher…

the same: 14, 18, 3, 12 .

That stability is everything.

Event-time windows are robust to arrival order.

They reflect the true historical timeline.

But There’s a Cost

Powerful semantics never come free.

### Event-time windows require:

### 1. Buffering

You must wait for late data.

### 2. Watermarks

### You need a signal that says:

“I believe all data before time T has arrived.”

Without watermarks, you can’t know when to emit final results.

### So event-time windowing is:

More correct

More complex

More resource-intensive

### Processing-time windowing is:

Simpler

Lower latency

Less correct for historical analysis

Let’s Make This Concrete With a Real Scenario

### Imagine you’re building:

Windowing by Time

Case A: Real-time server health dashboard

You want “requests per minute as observed.”

Processing-time windows are perfect.

Case B: Monthly billing system

A user uses the API at 11:59 PM, but the mobile device uploads the data at 12:10 AM.

Processing-time window would bill it to the next day.

Event-time window bills correctly.

One is operational reality.

The other is historical truth.

Different philosophies.

The Deep Insight From These Pages

The book isn’t just teaching APIs.

It’s teaching epistemology.

Processing time = when the system knew something.

Event time = when reality happened.

Those are not the same thing in distributed systems.

The whole field of modern stream processing exists because those two clocks diverge.

When clocks diverge, correctness becomes a design decision.

Mental Model to Lock This In

### If your question is:

“What is happening to my system right now?”

→ Use processing time.

### If your question is:

“What happened in the world at time T?”

→ Use event time.

The moment event time matters, processing-time windowing becomes dangerously misleading.

### If you'd like next, we can go deeper into:

Windowing by Time

How watermarks actually guarantee correctness

How early/on-time/late triggers interact with event-time windows

Why session windows behave radically differently under event vs processing time

Those next layers are where streaming systems stop being programming and start being time

mechanics.

Case 1 (Original arrival order): 5, 7 arrive around 12:05–12:06 9 arrive…

did not understand this part

Good. This is exactly the part that confuses almost everyone the first time.

Let’s slow it down and remove all abstraction. No Beam. No triggers. Just raw timeline thinking.

We’ll build this from scratch.

Imagine three events.

### All belong to the same 2-minute event-time window:

Event A → score 5 → happened at 12:00

Event B → score 7 → happened at 12:01

Event C → score 9 → happened at 12:01:30

### So in event time, they clearly belong together in window:

12:00 – 12:02

Correct total =

### 5 + 7 + 9 = 21

That is historical truth.

Now let’s introduce processing time — when the system sees them.

CASE 1 — Original Arrival Order

### Processing time arrival:

Windowing by Time

12:05 → 5 arrives

12:06 → 7 arrives

12:08 → 9 arrives

Now suppose we use 2-minute processing-time windows.

### Processing-time windows look like:

12:04–12:06

12:06–12:08

12:08–12:10

### Now place events based on when they ARRIVED:

Window 12:04–12:06

→ contains 5

Window 12:06–12:08

→ contains 7

Window 12:08–12:10

→ contains 9

### So totals become:

5

7

9

Not 21.

Already wrong from an event-time perspective.

CASE 2 — Same Events, Different Arrival Order

Now nothing changes about reality.

### They STILL happened at:

12:00, 12:01, 12:01:30

But network behaves differently.

### Processing time arrival:

12:05 → 9 arrives first

12:07 → 5 arrives

12:08 → 7 arrives

Windowing by Time

### Same processing-time windows:

12:04–12:06

12:06–12:08

12:08–12:10

### Now place them:

Window 12:04–12:06

→ contains 9

Window 12:06–12:08

→ contains 5

Window 12:08–12:10

→ contains 7

### Now totals are:

9

5

7

Different from Case 1.

Reality did not change.

Only arrival order changed.

Processing-time window results changed.

That’s the entire point.

Why This Happens

### Processing-time windows answer:

"What data did I observe during this system clock interval?"

### They do NOT answer:

"What happened in the world during that time?"

The system clock is grouping based on arrival.

Arrival order is unstable in distributed systems.

So processing-time results are unstable.

Windowing by Time

Now Compare With Event-Time Windowing

Same events.

Same two arrival patterns.

### Event-time windows:

12:00–12:02

All three events belong there.

So regardless of arrival order, final total =

21

Always.

Arrival order doesn’t matter.

That is the stability event-time windowing gives you.

The Deep Intuition

Processing time measures observation.

Event time measures reality.

If network jitter reorders events, observation changes.

Reality does not.

Processing-time windowing tracks observation.

Event-time windowing tracks reality.

### Here’s the mental trick that usually makes it click:

Imagine you're sorting letters into folders.

### Event-time windowing:

You sort letters by the date written on them.

### Processing-time windowing:

You sort letters by the date they arrived in your mailbox.

If postal delays happen, your folders look completely different.

Nothing magical. Just two different clocks.

Windowing by Time

Why the Book Shows Two Different Totals (12,18,18 vs 7,36,5)

That example just scales this exact idea to more numbers and multiple windows.

Same events.

Different arrival ordering.

Processing-time grouping shifts totals.

That’s it.

### If you want, next we can:

Draw it visually step by step

Or simulate a full 2-minute fixed window example exactly like the book

Or connect this to why watermarks even exist

### But first I want to know:

Is the difference between “happened at” and “arrived at” now clear in your head?

If that distinction is solid, everything else in streaming becomes much easier.

lets do 1st

Excellent. We’re going to draw this in your head like a whiteboard session.

No APIs. Just two axes and some dots.

Picture a graph.

Horizontal axis (→) = Event Time

Vertical axis (↑) = Processing Time

Every event is a dot somewhere on this plane.

STEP 1 — The Reality (Event Time)

### Three events happened in real life:

Windowing by Time

```text
A = score 5 happened at 12:00
```

```text
B = score 7 happened at 12:01
```

```text
C = score 9 happened at 12:01:30
```

### On the event-time axis, they all lie between:

12:00 — 12:02

### So visually (left to right on X-axis):

```text
|---- Window 12:00–12:02 ----|
```

A B C

### If we window by event time, we slice vertically like this:

```text
| 12:00–12:02 | 12:02–12:04 | ...
```

All three fall in the first slice.

```text
Total = 5 + 7 + 9 = 21
```

That slice does not care when data arrived.

It only cares where they sit on the X-axis.

STEP 2 — Now Let’s Add Processing Time

Now we plot when each event ARRIVED.

CASE 1 — Arrival Order A → B → C

### Processing times:

A arrived at 12:05

B arrived at 12:06

C arrived at 12:08

Now each dot moves upward to its arrival time.

### So imagine this:

Processing Time ↑

12:08 C

12:07

12:06 B

12:05 A

--------------------→ Event Time

12:00 12:01 12:02

Windowing by Time

Notice something weird.

They happened around 12:00.

But they were observed around 12:05–12:08.

They are diagonally shifted.

STEP 3 — Processing-Time Windows

Now instead of slicing vertically (event-time windows),

we slice horizontally.

### Processing-time windows:

12:04–12:06

12:06–12:08

12:08–12:10

Horizontal slices across the Y-axis.

Let’s drop the dots into these horizontal bands.

Window 12:04–12:06

→ contains A (5)

Window 12:06–12:08

→ contains B (7)

Window 12:08–12:10

→ contains C (9)

### So totals become:

5

7

9

Even though all three happened in the same real-world interval.

Processing-time windows are grouping by when we saw them, not when they happened.

STEP 4 — Change Only Arrival Order

Reality does NOT change.

### Still:

Windowing by Time

A at 12:00

B at 12:01

C at 12:01:30

But network behaves differently.

### Arrival:

C arrives at 12:05

A arrives at 12:07

B arrives at 12:08

### Now plot them:

Processing Time ↑

12:08 B

12:07 A

12:06

12:05 C

--------------------→ Event Time

12:00 12:01 12:02

Same dots horizontally.

Different vertical positions.

### Now apply the same processing-time slices:

12:04–12:06

→ contains C (9)

12:06–12:08

→ contains A (5)

12:08–12:10

→ contains B (7)

### Totals:

9

5

7

Different from previous case.

Nothing about history changed.

Only the vertical positions changed.

That is the instability.

Windowing by Time

STEP 5 — Now Reapply Event-Time Windowing

Forget horizontal slices.

### Go back to vertical slicing:

Event-time window 12:00–12:02

All three dots sit between 12:00 and 12:02 on X-axis.

No matter where they are vertically,

they still fall into the same vertical slice.

So final total always = 21.

Arrival order irrelevant.

The Key Visual Insight

Processing-time windows slice horizontally.

Event-time windows slice vertically.

Horizontal slicing depends on arrival order.

Vertical slicing depends only on when events occurred.

Distributed systems scramble vertical alignment.

They do not change historical timestamps.

### Now the book’s example with totals like:

12, 18, 18 vs 7, 36, 5

Is just this idea scaled up to many events and multiple windows.

Same X-axis.

Different Y-axis.

Horizontal slicing changes results.

### Now here’s the deeper question that unlocks watermarks:

If you slice vertically (event time), how do you know when you’ve received all dots for a given X-range?

Windowing by Time

That is the next intellectual leap.

Once this picture is stable in your mind, streaming systems stop feeling magical and start feeling

geometric.

Let this visualization settle for a moment.

## Source and extraction notes

- Source file: `Windowing by Time.pdf` or `Windowing by Time.md` from `obsedian_contents.zip`.
- Full text extracted from the supplied PDF (Windowing by Time.pdf). Page headers, footers and repeated chat speaker labels were removed; explanatory content was retained.
- A few PDF tables were extracted by the PDF text layer as separated cell fragments. Where this occurred, the original extracted values remain in the detailed section and a clean study table is provided in the quick-reference section above when the structure is clear.


## Related concepts

- [[stream-processing-windowing-strategies]]
- [[inner-joins-in-streaming-systems]]
