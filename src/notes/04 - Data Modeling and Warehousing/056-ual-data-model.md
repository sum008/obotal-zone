---
type: study-topic
area: Data Engineering
topic: "UAL Data Model - Airline Flight Booking"
source_url: "https://chatgpt.com/share/6847d839-a7d8-8001-bb07-cefbe5460eff"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/04-data-modeling-and-warehousing
---

# UAL Data Model: Airline Flight Booking

**Source:** https://chatgpt.com/share/6847d839-a7d8-8001-bb07-cefbe5460eff

---

## Overview

Comprehensive airline data model for a company like United Airlines, designed to support complex business questions including revenue per flight, revenue per booking, number of bookings per flight, journey-level bookings with layover support, PNR change scenarios, date dimension for pattern analysis, layover price impact, and regional booking trends.

---

## Core Entities and Relationships

### 1. Date Dimension (`dim_date`)

| Attribute | Value |
|-----------|-------|
| **Granularity** | Daily |
| **SCD Type** | Type 1 |
| **Purpose** | Enables time-based analysis (holidays, weekends, seasons) |

**Key Fields:**
- `date_key` (PK) — Surrogate key for joining
- `calendar_date` — Actual date (YYYY-MM-DD)
- `day_of_week`, `month`, `year` — Numerical values
- `is_weekend` — TRUE/FALSE for weekend behavior
- `is_holiday` — TRUE/FALSE for surge pricing/bookings

---

### 2. Flight Dimension (`dim_flight`)

| Attribute | Value |
|-----------|-------|
| **Granularity** | One row per flight schedule per day |
| **SCD Type** | Type 2 |
| **Purpose** | Tracks flight schedule changes over time (gate, aircraft, etc.) |

**Key Fields:**
- `flight_sk` (PK) — Surrogate key
- `flight_number` — Actual flight number (e.g., UA123)
- `carrier_code` — Airline code (e.g., UA for United)
- `departure_airport_code`, `arrival_airport_code` — Origin/destination airports
- `scheduled_departure_time`, `scheduled_arrival_time` — Date-time values
- `aircraft_type` — Boeing 777, Airbus A320, etc.
- `is_direct` — TRUE = No layover
- `layover_airports` — CSV/JSON string or array for connecting flights
- `effective_date`, `expiration_date`, `is_current` — SCD2 tracking

---

### 3. Airport Dimension (`dim_airport`)

| Attribute | Value |
|-----------|-------|
| **Granularity** | One per airport |
| **SCD Type** | Type 1 |
| **Purpose** | Regional analysis |

**Key Fields:**
- `airport_code` (PK) — 3-letter IATA code (e.g., JFK)
- `airport_name` — Human-readable name
- `city`, `state`, `country`, `zip_code` — Location metadata

---

### 4. Customer Dimension (`dim_customer`)

| Attribute | Value |
|-----------|-------|
| **Granularity** | One per customer |
| **SCD Type** | Type 2 |
| **Purpose** | Demographics and customer segmentation |

**Key Fields:**
- `customer_sk` (PK) — Surrogate key
- `customer_id` — Business ID (email, loyalty number)
- `first_name`, `last_name` — Name
- `email`, `phone` — Contact info
- `state`, `zip_code` — Region for geographical analysis
- `effective_date`, `expiration_date`, `is_current` — SCD2 tracking

---

### 5. Booking Header — PNR Level (`fact_booking_header`)

| Attribute | Value |
|-----------|-------|
| **Granularity** | One per PNR (Passenger Name Record) |
| **Type** | Transactional fact |

**Key Fields:**
- `pnr_id` (PK) — Unique PNR identifier
- `booking_date_key` (FK → `dim_date`) — When booking happened
- `customer_sk` (FK → `dim_customer`) — Who booked
- `total_booking_amount` — Aggregated cost across legs
- `journey_source_airport`, `journey_dest_airport` — Trip-level start/end
- `is_multi_leg` — TRUE = Multiple flights in journey
- `payment_method`, `promo_code` — Metadata for offers/discounts

---

### 6. Booking Detail — Leg Level (`fact_booking_detail`)

| Attribute | Value |
|-----------|-------|
| **Granularity** | One row per flight per PNR |
| **Type** | Transactional fact |

**Key Fields:**
- `booking_detail_id` (PK) — Individual leg identifier
- `pnr_id` (FK → `fact_booking_header`) — Links to booking header
- `flight_sk` (FK → `dim_flight`) — Which flight this leg belongs to
- `seat_class` — Economy, Business, etc.
- `fare_amount` — Base price for this leg
- `is_layover` — TRUE = stopover connection
- `is_main_leg` — TRUE = primary leg (source/destination)
- `seat_number` — Optional: seat assignment
- `revenue_amount` — Final chargeable revenue per leg (after discounts/fees)

---

### 7. Flight Operational Summary (`agg_flight_summary`)

| Attribute | Value |
|-----------|-------|
| **Granularity** | One row per `flight_sk` per day |
| **Type** | Periodic snapshot fact |

**Key Fields:**
- `flight_sk`, `date_key` (Composite PK)
- `total_seats` — Capacity of the plane
- `booked_seats` — How many were sold
- `total_revenue` — Sum of `revenue_amount` for the flight
- `number_of_pnrs` — Count of unique PNRs
- `number_of_layover` — How many were layover bookings
- `number_of_directs` — Opposite of above
- `cancellation_count` — Cancelled seats
- `avg_booking_lead_days` — Days between booking and departure

---

## Relationships

| From | To | Type |
|------|-----|------|
| `fact_booking_header` | `dim_customer` | M:1 |
| `fact_booking_header` | `dim_date` | M:1 |
| `fact_booking_detail` | `fact_booking_header` | M:1 |
| `fact_booking_detail` | `dim_flight` | M:1 |
| `dim_flight` | `dim_airport` (twice) | M:1 (src/dst) |
| `agg_flight_summary` | `dim_flight`, `dim_date` | M:1 |

---

## Business Requirements Mapping

| Requirement | Supported By |
|-------------|--------------|
| 1. Revenue per flight | `agg_flight_summary.total_revenue` or `SUM(fact_booking_detail.revenue_amount) GROUP BY flight_sk` |
| 2. Revenue per booking | `fact_booking_header.total_booking_amount` |
| 3. Bookings per flight | `COUNT(DISTINCT pnr_id)` in `fact_booking_detail GROUP BY flight_sk` |
| 4. Bookings for journey (layover) | Join `fact_booking_detail` + `fact_booking_header` using journey source-destination, filter `is_layover = true` |
| 5. PNR change scenarios | Same `pnr_id` for multi-leg (no change) vs. different `pnr_id` per leg (new bookings) — flag in `fact_booking_header` |
| 6. Date patterns | Join with `dim_date` for holidays, seasonality, weekends |
| 7. Layover price vs direct | Use `is_layover` in `fact_booking_detail`, compare `avg(revenue_amount)` between direct and layover |
| 8. Regional booking trends | Use `dim_customer.zip_code` or `dim_airport.state` for grouping |

---

## SCD Usage Summary

| Table | SCD Type | Why |
|-------|----------|-----|
| `dim_flight` | Type 2 | Flight schedules and aircraft might change historically |
| `dim_customer` | Type 2 | Track customer moves or name changes |
| `dim_date` | Type 1 | Dates don't change |
| `dim_airport` | Type 1 | Airports rarely change attributes |

---

## Analytical Use Cases Enabled

- Seasonal booking trends (via `dim_date`)
- Revenue vs layover correlation (via `fact_booking_detail.is_layover`)
- State/Zip-based revenue (via `dim_customer`)
- Multi-leg journey insights (via `fact_booking_detail` with `pnr_id`, `is_main_leg`)
- Booking behavior comparison: Direct vs Layover (via `fare_amount`, `booking_lead_time`)

---

## Detailed Column Reference

### `dim_date` — Date Dimension

| Column | Description | Use Case |
|--------|-------------|----------|
| `date_key` | Surrogate key (int, PK) for joining | Used in all fact tables |
| `calendar_date` | Actual date (YYYY-MM-DD) | Reporting or filters |
| `day_of_week` | Monday, Tuesday, etc. | Weekday vs weekend patterns |
| `month`, `year` | Numerical values | Monthly/yearly aggregation |
| `is_weekend` | TRUE/FALSE | Weekend behavior |
| `is_holiday` | TRUE/FALSE | Surge pricing or bookings |

### `dim_flight` — Flight Schedule

| Column | Description | Use Case |
|--------|-------------|----------|
| `flight_sk` | Surrogate key (PK) | Joins with fact tables |
| `flight_number` | Actual flight number (e.g., UA123) | Display, grouping |
| `carrier_code` | Airline code (e.g., UA) | Multi-carrier analysis |
| `departure_airport_code`, `arrival_airport_code` | Origin/destination airports | Join with `dim_airport` |
| `scheduled_departure_time`, `scheduled_arrival_time` | Date-time values | Schedule delays, duration |
| `aircraft_type` | Boeing 777, Airbus A320, etc. | Capacity, fuel, route types |
| `is_direct` | TRUE = No layover | Compare direct vs layover routes |
| `layover_airports` | CSV/JSON string or array | Long routes (e.g., NYC → DEL via FRA) |
| `effective_date`, `expiration_date` | SCD2 tracking of flight changes | Historic data consistency |
| `is_current` | Active flight config flag | Filtering latest flight setup |

### `dim_airport` — Airport Info

| Column | Description | Use Case |
|--------|-------------|----------|
| `airport_code` | 3-letter IATA code (e.g., JFK) | Join with flight data |
| `airport_name` | Human-readable name | Display |
| `city`, `state`, `country`, `zip_code` | Location metadata | Group by region, demographics |

### `dim_customer` — Passenger Information

| Column | Description | Use Case |
|--------|-------------|----------|
| `customer_sk` | Surrogate key (PK) | Used in fact table joins |
| `customer_id` | Business ID (email, loyalty number) | Display, de-duplication |
| `first_name`, `last_name` | Name | Reports, personalization |
| `email`, `phone` | Contact info | Marketing or alerts |
| `state`, `zip_code` | Region | Regional sales, geography |
| `effective_date`, `expiration_date`, `is_current` | SCD2 tracking | Historical tracking if customers move |

### `fact_booking_header` — Booking Level (PNR)

| Column | Description | Use Case |
|--------|-------------|----------|
| `pnr_id` | Unique PNR identifier (PK) | Key identifier |
| `booking_date_key` | FK to `dim_date` | When booking happened |
| `customer_sk` | FK to `dim_customer` | Who booked the ticket |
| `total_booking_amount` | Aggregated cost across legs | Full journey revenue |
| `journey_source_airport`, `journey_dest_airport` | Trip-level start & end | Not necessarily direct flight |
| `is_multi_leg` | TRUE = Multiple flights in journey | Layover analysis |
| `payment_method`, `promo_code` | Metadata | Offers, discounts, payment method |

### `fact_booking_detail` — Leg-Level Booking Info

| Column | Description | Use Case |
|--------|-------------|----------|
| `booking_detail_id` | PK | Individual leg identifier |
| `pnr_id` | FK to `fact_booking_header` | Get full booking |
| `flight_sk` | FK to `dim_flight` | What flight was taken |
| `seat_class` | Economy, Business, etc. | Fare class analysis |
| `fare_amount` | Fare per leg (before fees/taxes) | Price component |
| `is_layover` | TRUE = stopover leg | Compare layover vs direct |
| `is_main_leg` | TRUE = source/destination leg | Total journey context |
| `seat_number` | 12A, 3C, etc. | Optional |
| `revenue_amount` | Final chargeable revenue per leg | Revenue splits |

### `agg_flight_summary` — Aggregated Flight Metrics

| Column | Description | Use Case |
|--------|-------------|----------|
| `flight_sk`, `date_key` | Composite PK | Identify a flight occurrence |
| `total_seats` | Capacity of the plane | Utilization rates |
| `booked_seats` | How many were sold | Load factor |
| `total_revenue` | Sum of `revenue_amount` | Financial metrics |
| `number_of_pnrs` | Count of unique PNRs | Passenger count |
| `number_of_layover` | How many were layover bookings | Behavioral analysis |
| `number_of_directs` | Opposite of above | Comparison |
| `cancellation_count` | Cancelled seats | Flight reliability |
| `avg_booking_lead_days` | Days between booking and departure | Consumer behavior, forecasting |

---

## SQL DDL

```sql
-- Dimensions
CREATE TABLE dim_date (
    date_key INT PRIMARY KEY,
    calendar_date DATE NOT NULL,
    day_of_week VARCHAR(10),
    month INT,
    year INT,
    is_weekend BOOLEAN,
    is_holiday BOOLEAN
);

CREATE TABLE dim_airport (
    airport_code VARCHAR(10) PRIMARY KEY,
    airport_name VARCHAR(100),
    city VARCHAR(50),
    state VARCHAR(50),
    country VARCHAR(50),
    zip_code VARCHAR(20)
);

CREATE TABLE dim_flight (
    flight_sk INT PRIMARY KEY,
    flight_number VARCHAR(20),
    carrier_code VARCHAR(10),
    departure_airport_code VARCHAR(10),
    arrival_airport_code VARCHAR(10),
    scheduled_departure_time TIMESTAMP,
    scheduled_arrival_time TIMESTAMP,
    aircraft_type VARCHAR(50),
    is_direct BOOLEAN,
    layover_airports VARCHAR(500),
    effective_date DATE,
    expiration_date DATE,
    is_current BOOLEAN
);

CREATE TABLE dim_customer (
    customer_sk INT PRIMARY KEY,
    customer_id VARCHAR(50),
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    email VARCHAR(100),
    phone VARCHAR(20),
    state VARCHAR(50),
    zip_code VARCHAR(20),
    effective_date DATE,
    expiration_date DATE,
    is_current BOOLEAN
);

-- Fact Tables
CREATE TABLE fact_booking_header (
    pnr_id VARCHAR(50) PRIMARY KEY,
    booking_date_key INT REFERENCES dim_date(date_key),
    customer_sk INT REFERENCES dim_customer(customer_sk),
    total_booking_amount DECIMAL(10,2),
    journey_source_airport VARCHAR(10),
    journey_dest_airport VARCHAR(10),
    is_multi_leg BOOLEAN,
    payment_method VARCHAR(50),
    promo_code VARCHAR(50),
    passenger_count INT DEFAULT 1,
    booking_group_id VARCHAR(50)
);

CREATE TABLE fact_booking_detail (
    booking_detail_id INT PRIMARY KEY,
    pnr_id VARCHAR(50) REFERENCES fact_booking_header(pnr_id),
    flight_sk INT REFERENCES dim_flight(flight_sk),
    seat_class VARCHAR(20),
    fare_amount DECIMAL(10,2),
    is_layover BOOLEAN,
    is_main_leg BOOLEAN,
    seat_number VARCHAR(10),
    revenue_amount DECIMAL(10,2)
);

-- Aggregate Table
CREATE TABLE agg_flight_summary (
    flight_sk INT REFERENCES dim_flight(flight_sk),
    date_key INT REFERENCES dim_date(date_key),
    total_seats INT,
    booked_seats INT,
    total_revenue DECIMAL(12,2),
    number_of_pnrs INT,
    number_of_layover INT,
    number_of_directs INT,
    cancellation_count INT,
    avg_booking_lead_days DECIMAL(5,2),
    PRIMARY KEY (flight_sk, date_key)
);

-- Optional: Cancellation Tracking
CREATE TABLE fact_booking_cancellation (
    cancellation_id INT PRIMARY KEY,
    pnr_id VARCHAR(50) REFERENCES fact_booking_header(pnr_id),
    cancellation_date_key INT REFERENCES dim_date(date_key),
    reason_code VARCHAR(50),
    refunded_amount DECIMAL(10,2),
    penalty_fee DECIMAL(10,2)
);

-- Optional: Holiday Dimension
CREATE TABLE dim_holiday (
    holiday_date DATE PRIMARY KEY,
    holiday_name VARCHAR(100),
    region VARCHAR(50),
    is_peak_travel BOOLEAN
);
```

---

## Example Analytical Queries

### Revenue per Flight
```sql
SELECT f.flight_number, SUM(fbd.revenue_amount) AS total_revenue
FROM fact_booking_detail fbd
JOIN dim_flight f ON fbd.flight_sk = f.flight_sk
GROUP BY f.flight_number;
```

### Layover vs Direct Fare Comparison (Business Class)
```sql
SELECT is_layover, AVG(fare_amount) AS avg_fare
FROM fact_booking_detail
WHERE seat_class = 'Business'
GROUP BY is_layover;
```

### Single-leg vs Multi-leg Revenue
```sql
SELECT is_multi_leg, SUM(total_booking_amount) AS total_revenue
FROM fact_booking_header
GROUP BY is_multi_leg;
```

### Top 5 Booking Origin-Destination Pairs
```sql
SELECT journey_source_airport, journey_dest_airport, COUNT(*) AS bookings
FROM fact_booking_header
GROUP BY journey_source_airport, journey_dest_airport
ORDER BY bookings DESC
LIMIT 5;
```

### Promo Code Effectiveness
```sql
SELECT promo_code, COUNT(*) AS usage_count, SUM(total_booking_amount) AS revenue_generated
FROM fact_booking_header
WHERE promo_code IS NOT NULL
GROUP BY promo_code
ORDER BY revenue_generated DESC;
```

### Peak Booking Periods by Month
```sql
SELECT d.month, d.year,
    COUNT(*) AS total_bookings,
    SUM(fbh.total_booking_amount) AS total_revenue
FROM fact_booking_header fbh
JOIN dim_date d ON fbh.booking_date_key = d.date_key
GROUP BY d.year, d.month
ORDER BY d.year, d.month;
```

### Holiday vs Non-Holiday Booking Behavior
```sql
SELECT d.is_holiday,
    COUNT(*) AS bookings,
    AVG(fbh.total_booking_amount) AS avg_booking_amount
FROM fact_booking_header fbh
JOIN dim_date d ON fbh.booking_date_key = d.date_key
GROUP BY d.is_holiday;
```

### Booking Lead Time Analysis
```sql
SELECT AVG(DATEDIFF('day', d.calendar_date, f.scheduled_departure_time)) AS avg_lead_days
FROM fact_booking_detail bd
JOIN fact_booking_header bh ON bd.pnr_id = bh.pnr_id
JOIN dim_flight f ON bd.flight_sk = f.flight_sk
JOIN dim_date d ON bh.booking_date_key = d.date_key;
```

### Group Booking Analysis
```sql
SELECT pnr_id, total_booking_amount, passenger_count,
    ROUND(total_booking_amount / NULLIF(passenger_count, 0), 2) AS revenue_per_passenger
FROM fact_booking_header
WHERE passenger_count > 1;
```

### Split-PNR / Booking Group Revenue
```sql
SELECT booking_group_id,
    COUNT(DISTINCT pnr_id) AS total_pnrs,
    SUM(total_booking_amount) AS combined_revenue
FROM fact_booking_header
WHERE booking_group_id IS NOT NULL
GROUP BY booking_group_id;
```

### Rolling 7-Day Revenue Trends for Top Routes
```sql
SELECT
    journey_source_airport,
    journey_dest_airport,
    d.calendar_date,
    SUM(total_booking_amount) OVER (
        PARTITION BY journey_source_airport, journey_dest_airport
        ORDER BY d.calendar_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS rolling_7day_revenue
FROM fact_booking_header fbh
JOIN dim_date d ON fbh.booking_date_key = d.date_key
WHERE journey_source_airport IN ('JFK', 'LAX', 'ORD')
  AND journey_dest_airport IN ('SFO', 'LHR', 'NRT');
```

### Load Factor (Seat Utilization) per Flight
```sql
SELECT
    f.flight_number,
    d.calendar_date,
    ROUND(afs.booked_seats * 100.0 / NULLIF(afs.total_seats, 0), 2) AS load_factor_pct
FROM agg_flight_summary afs
JOIN dim_flight f ON afs.flight_sk = f.flight_sk
JOIN dim_date d ON afs.date_key = d.date_key
ORDER BY load_factor_pct DESC;
```

### Customer Loyalty: Average Booking Frequency
```sql
SELECT c.customer_id, c.first_name, c.last_name,
    COUNT(DISTINCT fbh.pnr_id) AS total_bookings,
    AVG(fbh.total_booking_amount) AS avg_booking_value
FROM fact_booking_header fbh
JOIN dim_customer c ON fbh.customer_sk = c.customer_sk
GROUP BY c.customer_id, c.first_name, c.last_name
HAVING COUNT(DISTINCT fbh.pnr_id) > 5
ORDER BY total_bookings DESC;
```

### Fare Analysis per Seat Class
```sql
SELECT
    seat_class,
    COUNT(*) AS legs_booked,
    AVG(fare_amount) AS avg_fare,
    MIN(fare_amount) AS min_fare,
    MAX(fare_amount) AS max_fare
FROM fact_booking_detail
GROUP BY seat_class
ORDER BY avg_fare DESC;
```

### Sudden Spike in Group Bookings (Anomaly Detection)
```sql
SELECT booking_date_key, COUNT(*)
FROM fact_booking_header
WHERE passenger_count > 3
GROUP BY booking_date_key
HAVING COUNT(*) > (
    SELECT AVG(cnt) + 3 * STDDEV(cnt)
    FROM (
        SELECT COUNT(*) AS cnt
        FROM fact_booking_header
        WHERE passenger_count > 3
        GROUP BY booking_date_key
    ) sub
);
```

---

## Advanced Modeling Extensions

### 1. Group Bookings Under One PNR

Add `passenger_count` to `fact_booking_header` (default 1):
```sql
ALTER TABLE fact_booking_header ADD passenger_count INT DEFAULT 1;
```
Enables: Group size tracking, avg revenue per passenger, group discount marketing.

### 2. PNR Changing Between Legs (Codeshare/Partner Airlines)

Add `booking_group_id` to `fact_booking_header`:
```sql
ALTER TABLE fact_booking_header ADD booking_group_id VARCHAR(50);
```
Links related PNRs for same journey (e.g., UA + LH codeshare).
Query: Combine revenue across related PNRs using `booking_group_id`.

### 3. Seasonality & Holiday Analysis

- Add `dim_holiday` table (see DDL above)
- Join with `dim_date` for holiday-specific analysis
- Supports regional holiday analysis via `region` column

### 4. Cancellation/Refund Tracking

Add `fact_booking_cancellation` table (see DDL above):
- Enables churn analysis
- Refund policy optimization
- Canceled revenue recovery

---

## Dashboard Design Concepts

### Group Booking Analysis
- Avg Group Size: `AVG(passenger_count)`
- Total Group Bookings: `COUNT(*) WHERE passenger_count > 1`
- Revenue from Group Bookings: `SUM(total_booking_amount)`
- Visualizations: Histogram of group sizes, Pie chart group vs solo, Bar chart revenue per passenger

### Split-PNR / Booking Group Insights
- Avg Legs per Booking Group
- Top Booking Groups by Revenue
- Route Mapping: Source → Layover → Destination (Sankey diagram)

### Seasonal & Holiday Trends
- Total Holiday Bookings
- Avg Booking Amount on Holidays
- Peak Months
- Visualizations: Line chart monthly bookings (YoY), Bar chart holiday vs regular, Calendar heatmap

---

## Related Topics

- [[044-data-modeling-master-table-cumulative-table-design-backfilling-olap-cube]] — Master tables, cumulative design
- [[035-data-modeling-concepts]] — Data modeling fundamentals
- [[041-regular-expressions]] — Pattern matching for data quality