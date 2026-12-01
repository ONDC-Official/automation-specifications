# Ride-hailing

---

## Overview

Ride-hailing covers on-demand and scheduled point-to-point rides, and hourly rentals, offered by ride providers such as cab, auto-rickshaw and two-wheeler operators. Each ride provider manages its own fleet, drivers, fares and cancellation policy.

ONDC lets consumer apps and ride providers connect through one open protocol, so neither side has to build separate integrations. A consumer app joins the network once and can book rides from any participating ride provider. A ride provider joins once and becomes available to every participating consumer app.

The ride provider stays responsible for the ride itself: assigning the driver and vehicle, calculating the fare, running the ride, issuing the invoice and handling support. ONDC standardizes how apps search, get a fare quote, book, track, cancel and rate a ride.

This page covers ONDC:TRV10 version 2.1.0. It supports four ride categories (ON_DEMAND_TRIP, ON_DEMAND_RENTAL, SCHEDULED_TRIP and SCHEDULED_RENTAL) across three vehicle categories (CAB, AUTO_RICKSHAW and TWO_WHEELER).

This page explains the use case from a business and product view. The technical flows and payloads are in the API Walkthrough tab.

---

## Participants

| Participant | What This Means |
|---|---|
| Consumer App (BAP) | The app the rider uses. It lets the rider look for rides, compare fares, book, follow the ride, pay, rate and ask for help. |
| Ride Provider (BPP) | The company that owns the service. It offers vehicles and fares, assigns the driver, keeps the app informed as the ride progresses, and issues the invoice. |
| Gateway | The network service that passes the rider's search to all registered ride providers. After the search, the consumer app and the ride provider talk to each other directly. |

---

## The User Journey

The rider searches for a ride between a pickup and a drop point, compares vehicles and fares, books, gets a driver, follows the ride, and pays and rates at the end.

```
[Search Ride] ───► [Compare Fares] ───► [Select Vehicle] ───► [Provide Rider Details] ───► [Confirm Booking] ───► [Driver Assigned] ───► [Ride in Progress] ───► [Ride Ends: Pay & Rate]
```

```mermaid
sequenceDiagram
    participant R as Rider
    participant BAP as Consumer App (BAP)
    participant GW as Gateway
    participant BPP as Ride Provider (BPP)
    R->>BAP: Enter pickup and drop
    BAP->>GW: /search (ride request)
    GW->>BPP: /search (ride request)
    BPP-->>BAP: /on_search (vehicles and fares)
    R->>BAP: Choose vehicle
    BAP->>BPP: /select (chosen vehicle)
    BPP-->>BAP: /on_select (fare quote)
    BAP->>BPP: /init (rider, payment details)
    BPP-->>BAP: /on_init (final quote, terms)
    R->>BAP: Confirm booking
    BAP->>BPP: /confirm (book ride)
    BPP-->>BAP: /on_confirm (driver, vehicle, OTP)
    BPP-->>BAP: /on_status (pickup progress updates)
    BAP->>BPP: /track (where is driver)
    BPP-->>BAP: /on_track (live location)
    BPP-->>BAP: /on_update (ride ended, final fare)
    BPP-->>BAP: /on_status (completed, invoice)
    BAP->>BPP: /rating (rider feedback)
```

The journey has these stages:

### 1. Ride Search

The rider tells the consumer app where to go and what kind of ride they want.

| Field | Key | Type / Values |
|---|---|---|
| City | city.code | Text, e.g. std:080 |
| Ride category | category.descriptor.code | ON_DEMAND_TRIP, ON_DEMAND_RENTAL, SCHEDULED_TRIP, SCHEDULED_RENTAL |
| Pickup point | stops[type=START].location | gps, address, city, area_code |
| Drop point | stops[type=END].location | gps, address, city, area_code (not needed for rentals) |
| Intermediate stop | stops[type=INTERMEDIATE_STOP] | Same as pickup point |
| Pickup time | stops[type=START].time.timestamp | ISO 8601 timestamp (needed for scheduled rides) |
| Driver gender | agent.person.gender | FEMALE |
| Payment collector | payment.collected_by | BAP, BPP |

Network interaction:

- **/search**: The consumer app sends the ride request to the Gateway, which passes it to registered ride providers.
- **/on_search**: Each ride provider replies with its vehicle options, estimated fares, payment options and cancellation terms.

### 2. Ride Options and Fare Comparison

The consumer app shows the replies side by side so the rider can compare. No new rider input is needed at this stage. Ride options may include:

- Vehicle categories and variants, such as Hatchback, Sedan, SUV, Auto-rickshaw and Two-wheeler
- A fare estimate with a minimum and maximum
- Fare details such as base fare, per-km fare, waiting and night charges
- Optional add-ons, such as ride insurance
- Cancellation terms for each ride stage

### 3. Vehicle Selection and Fare Quote

The rider picks a vehicle and gets a firm fare quote. Add-ons, a bid price and accessibility needs are optional and depend on what the ride provider supports.

| Field | Key | Type / Values |
|---|---|---|
| Ride provider | provider.id | Text |
| Vehicle option | items[].id | Text, from the search reply |
| Add-ons | items[].add_ons | Optional services, e.g. insurance [verify] |
| Bid price | tags (bid) | Amount proposed by the rider [verify] |
| Accessibility needs | tags (DISABILITY_*) | Disability-related needs [verify] |

Network interaction:

- **/select**: The consumer app sends the chosen vehicle and any add-ons, bid or accessibility needs.
- **/on_select**: The ride provider returns the fare quote with its breakup (base fare, distance fare, add-on charges), route and validity.

### 4. Rider Details and Payment Terms

The rider gives the details needed to book and agrees how the fare will be paid.

| Field | Key | Type / Values |
|---|---|---|
| Rider name | customer.person.name | Text |
| Rider phone | customer.contact.phone | Text |
| Billing name | billing.name | Text |
| Payment type | payments[].type | ON_FULFILLMENT, PRE_ORDER, POST_FULFILLMENT |
| Payment collector | payments[].collected_by | BAP, BPP |

Network interaction:

- **/init**: The consumer app sends the rider, billing and payment details.
- **/on_init**: The ride provider returns the draft booking with the payment ID, final quote, cancellation terms and settlement terms.

### 5. Booking Confirmation and Driver Assignment

The rider confirms the booking. The ride provider assigns a driver and vehicle, either at once or shortly after.

| Field | Key | Type / Values |
|---|---|---|
| Payment reference | payments[].id | Payment ID received in the draft booking |

Network interaction:

- **/confirm**: The consumer app confirms the booking using the payment ID from the draft booking.
- **/on_confirm**: The ride provider creates the booking and replies in one of two ways:
  - **Driver assigned** (RIDE_ASSIGNED): driver name, phone, photo and rating, vehicle details and the ride OTP.
  - **Driver to be assigned** (RIDE_CONFIRMED): driver details follow later in an unsolicited /on_update.

### 6. Ride Tracking and Status

The ride provider keeps the consumer app updated, and the rider can follow the vehicle on a map. No new rider input is needed.

| State | Meaning |
|---|---|
| RIDE_CONFIRMED | Booking confirmed; driver not yet assigned |
| RIDE_ASSIGNED | Driver and vehicle assigned |
| RIDE_ENROUTE_PICKUP | Driver is on the way to the pickup point |
| RIDE_ARRIVED_PICKUP | Driver has reached the pickup point |
| RIDE_STARTED | Rider shared the OTP and the ride has started |
| RIDE_ENDED | Ride completed at the drop point |
| RIDE_CANCELLED | Ride cancelled |

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 40, "rankSpacing": 50, "padding": 14}}}%%
flowchart LR
    A("<b>1. RIDE_CONFIRMED</b><br/>Booking confirmed")
    B("<b>2. RIDE_ASSIGNED</b><br/>Driver assigned")
    C("<b>3. RIDE_ENROUTE_PICKUP</b><br/>Driver on the way")
    D("<b>4. RIDE_ARRIVED_PICKUP</b><br/>Driver at pickup")
    E("<b>5. RIDE_STARTED</b><br/>OTP shared, ride begins")
    F("<b>RIDE_ENDED</b><br/>Dropped at destination")
    X("<b>RIDE_CANCELLED</b><br/>Ride cancelled")
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    A -.-> X
    B -.-> X
    C -.-> X
    D -.-> X
    B -. "self-pickup" .-> E
    classDef main fill:#ffffff,stroke:#64748b,stroke-width:2px,color:#1e293b
    classDef done fill:#e6f4ec,stroke:#2f855a,stroke-width:2px,color:#1e293b
    classDef soft fill:#f1f5f9,stroke:#64748b,stroke-width:2px,stroke-dasharray:4 3,color:#1e293b
    classDef cancel fill:#fbeaea,stroke:#c0504d,stroke-width:2px,color:#1e293b
    class A,B,C,D,E main
    class F done
    class X cancel
    linkStyle 0,1,2,3,4 stroke:#64748b,stroke-width:2px
    linkStyle 5,6,7,8 stroke:#c0504d,stroke-width:1.5px
    linkStyle 9 stroke:#64748b,stroke-width:1.5px
```

The solid line is the normal ride. Dotted lines are the exceptions: the grey one is the self-pickup shortcut from RIDE_ASSIGNED to RIDE_STARTED, and the red ones are cancellation by the rider or driver (or no driver found) at any point before the ride starts.

When no driver is found at confirmation, the ride provider returns an error and no booking is created.

Network interaction:

- **/on_status** (unsolicited): The ride provider pushes the new ride state each time the ride moves forward.
- **/track** and **/on_track**: The consumer app asks for the vehicle location and gets the current position.
- **/status** and **/on_status**: The consumer app can ask for the latest booking status at any time.

### 7. Ride Completion, Payment and Rating

When the ride ends, the rider sees the final fare and invoice and can rate the ride.

| Field | Key | Type / Values |
|---|---|---|
| Rating | rating_value | Number [verify] |
| Feedback | feedback_form | Free text [verify] |

Network interaction:

- **/on_update** (unsolicited): The ride provider sends the final fare, including changes for route, waiting time or tolls.
- **/on_status**: The booking is marked completed and paid, and the invoice is shared.
- **/rating**: The consumer app sends the rider's rating and feedback.

---

## Additional Scenarios

### Scheduled Rides and Rentals

A rider can book a ride for a later time (SCHEDULED_TRIP) or a vehicle by the hour (ON_DEMAND_RENTAL, SCHEDULED_RENTAL). Scheduled rides carry the pickup time in the search. Rentals may have only a pickup point, and the fare depends on duration and distance packages.

### Self-Pickup

For queue-based pickups such as airports or railway stations, the fulfillment type is SELF_PICKUP. The rider walks to the vehicle, so the ride goes straight from RIDE_ASSIGNED to RIDE_STARTED.

### Driver Not Found

If no driver is available, the ride provider tells the consumer app:

- **At confirmation**: /on_confirm returns an error instead of a booking.
- **After confirmation**: an unsolicited /on_cancel cancels the ride with the reason "driver not found".

### Ride Cancellation by Rider

```
[Cancel Request] ───► [Soft Cancel: Review Charges] ───► [Confirm Cancel] ───► [Ride Cancelled]
```

- **/cancel** (SOFT_CANCEL): The consumer app asks what cancelling would cost.
- **/on_cancel**: The ride provider returns the cancellation charges for the current ride stage.
- **/cancel** (CONFIRM_CANCEL): The rider accepts and the consumer app confirms.
- **/on_cancel**: The ride provider cancels the ride and returns the final booking.

### Ride Cancellation by Driver

The ride provider cancels through an unsolicited **/on_cancel** with the driver cancellation reason. The consumer app can then offer the rider a new search.

### Technical Cancellation

If the consumer app does not receive /on_confirm in time, it checks the booking with **/status** and cancels it with **/cancel**, so neither side keeps an orphan booking.

### Change of Stops

The rider can add or change an intermediate stop during the ride.

- **/update** (SOFT_UPDATE): The consumer app sends the new stop and gets a revised fare.
- **/update** (CONFIRM_UPDATE): The rider accepts and the consumer app confirms the change.

A ride provider may decline a soft cancel or soft update. The consumer app must handle this.

### Payment Collected by the Consumer App

The consumer app can collect the fare instead of the ride provider, either before the ride (PRE_ORDER) or after it (POST_FULFILLMENT). The ride provider shares its settlement terms in /on_init. A cancellation fee, if any, is collected as a separate payment.

### Bid, Tip and Add-ons

- **Bid**: The rider proposes a fare in /select, before booking.
- **Tip**: The rider adds an extra amount after the ride.
- **Add-ons**: Optional services such as ride insurance are chosen in /select and shown in the quote.

### Accessibility and Female Driver

- **Accessibility**: The rider shares disability-related needs in /select.
- **Female driver**: The rider asks for a female driver through the driver gender preference in /search.

### Support and SOS

During the ride, the rider can raise a support request, such as SOS, a long halt or a route deviation, through **/support**. The ride provider replies with its contact details (phone, email, URL) through **/on_support**.

---

## Issue and Grievance Management

A rider can raise a complaint about the ride or the payment through the consumer app. The app passes it to the ride provider using the network's Issue and Grievance Management (IGM) process:

- **Register**: The rider raises the issue in the consumer app [/issue].
- **Process**: The ride provider acknowledges and investigates it [/on_issue].
- **Resolve**: The ride provider shares the outcome, such as a refund [/on_issue_status].
- **Close or escalate**: The rider accepts the resolution and the issue is closed, or rejects it and escalates it as a grievance.

---

## Detailed Protocol Flows

The ride-hailing flows are grouped by purpose. Each group covers every variant of that kind, whether on-demand or scheduled. `search` goes through the Gateway; all other calls go directly between the consumer app (BAP) and the ride provider (BPP).

### 1. Standard Ride (Driver Assigned at or after Confirmation)

The core booking flow. Two variants exist, depending on when the driver is assigned.

- **Driver assigned at confirmation:** `/on_confirm` returns order status `ACTIVE`, ride state `RIDE_ASSIGNED`, the driver (name, contact, image, rating), the vehicle (category, variant, make, model, registration) and the `OTP` on the pickup stop.
- **Driver assigned after confirmation:** `/on_confirm` returns `RIDE_CONFIRMED` with no driver. An unsolicited `/on_update` later returns `RIDE_ASSIGNED` with the driver, vehicle and `OTP`.

Common steps:

- **`/search`, `/on_search`**: pickup (`START`) and drop (`END`) stops, then the catalog with vehicle items, `fulfillments`, `payments`, `cancellation_terms` and `BPP_TERMS`.
- **`/select`, `/on_select`**: the fare quote (`BASE_FARE`, `DISTANCE_FARE`) with a validity time (`quote.ttl`).
- **`/init`, `/on_init`**: customer, billing and payment (`ON_FULFILLMENT`, `NOT_PAID`, collected by `BPP`). The response carries the payment ID and settlement tags.
- **`/on_status`** (unsolicited): `RIDE_ENROUTE_PICKUP`, `RIDE_ARRIVED_PICKUP`, `RIDE_STARTED`, `RIDE_ENDED`.
- **`/track`, `/on_track`**: live location (`tracking.location`).
- **`/on_update`** (unsolicited): the final quote at `RIDE_ENDED`.
- **`/status`, `/on_status`**: order `COMPLETED`, payment `PAID` and an `INVOICE` document.
- **`/rating`**: rating value, category and feedback.
- **`/on_support`** (unsolicited): support contact details with code `SOS`.

### 2. Ride Preferences and Extras

Variants of the standard ride in which the rider adds a requirement. The rest of the flow is unchanged.

- **Self-pickup:** the fulfillment type is `SELF_PICKUP`. After assignment the ride goes straight to `RIDE_STARTED`, with no `RIDE_ENROUTE_PICKUP` or `RIDE_ARRIVED_PICKUP`.
- **Female driver:** `/search` carries customer and agent gender `FEMALE`.
- **Accessibility needs:** `/select` carries `DISABILITY_*` tag groups (for example `DISABILITY_VIS`). The same tags appear in `/on_search`, `/on_select`, `/on_confirm` and `/on_status`.
- **Add-ons:** `/select` carries `items[].add_ons[]` (`id`, selected count). The quote gains an `ADD_ONS` line.
- **Pre-order bid:** `/select` carries the bid in `items[].price`. The quote shows it as `BUYER_ADDITIONAL_AMOUNT`.
- **Post-order tip:** after the ride, `/update` (`order.quote.breakup`) adds a `BUYER_ADDITIONAL_AMOUNT` line, and `/on_update` returns the updated order.

### 3. Payment Collected by the Consumer App

The BAP collects the fare (`collected_by: BAP`). Three variants differ in when the payment is made.

- **Collected after the ride:** `/init` has `ON_FULFILLMENT`; `/on_init` returns `PRE_ORDER` with the settlement tags (amount, bank code, account number, virtual payment address). After the ride, `/update` (`order.payments`) sends the payment (`PAID`, amount, currency, transaction ID) and `/on_update` confirms it.
- **Collected before the ride (pre-order):** payment type `PRE_ORDER`, marked `PAID` from `/on_confirm`. No payment `/update` follows.
- **Collected before the ride, with final quote settled after:** payment is `PRE_ORDER` and `PAID` at confirmation. After `RIDE_ENDED`, `/update` sends a `POST_FULFILLMENT` payment for the final quote and `/on_update` completes the order.

### 4. Multiple Stops and Change of Stops

- **Multiple stops:** `/search` carries `START`, `INTERMEDIATE_STOP` and `END`. The rest follows the standard flow.
- **Change of stop:** during the ride, `/update` (`order.fulfillments`) with order status `SOFT_UPDATE` and the new stop (`id`, `parent_stop_id`, `location.gps`) returns a revised fare in `/on_update`. A second `/update` with `CONFIRM_UPDATE` applies it, and `/on_update` returns `UPDATED`.

### 5. Rentals and Scheduled Rides

- **On-demand rental:** `/search` has category `ON_DEMAND_RENTAL` and a `START` stop, with an optional `END` stop. The quote may include an `ADD_ONS` line.
- **Scheduled rental:** category `SCHEDULED_RENTAL`, with a `START` stop. The driver is assigned after `/on_confirm`.
- **Scheduled trip:** category `SCHEDULED_TRIP`. The `START` stop has `time.timestamp`. The driver is assigned after `/on_confirm`, and the ride ends with `/on_update`, then `/status` and `/rating`.
- **Scheduled variants:** a scheduled trip can also include add-ons, a pre-order bid or consumer-app payment collection, and any of these can omit the `RIDE_ENROUTE_PICKUP` update.

### 6. Cancellation Flows

- **Cancellation by rider:** `/cancel` with `SOFT_CANCEL` and a reason code returns `/on_cancel` with cancellation charges and refund. `/cancel` with `CONFIRM_CANCEL` then returns `/on_cancel` with status `CANCELLED` and ride state `RIDE_CANCELLED`. This works the same for on-demand and scheduled rides.
- **Cancellation by driver:** an unsolicited `/on_cancel` with `cancelled_by: PROVIDER`, the driver cancellation reason and `RIDE_CANCELLED`. The quote shows `REFUND` and `CANCELLATION_CHARGES`.
- **Technical cancellation:** if `/on_confirm` reaches the BAP after its time-to-live, the BAP rejects it, checks the booking with `/status`, and sends `/cancel` with reason `000` (soft, then confirm).
- **Declined soft cancel or soft update:** the ride provider does not accept the request. `/on_cancel` or `/on_update` returns `SOFT_CANCEL` or `SOFT_UPDATE`, no confirm step follows and the ride continues with `/on_status`.

### 7. Driver Not Found

- **At confirmation:** `/on_confirm` returns an error (`90203`) and no order.
- **After confirmation:** `/on_confirm` returns `RIDE_CONFIRMED`, then an unsolicited `/on_cancel` with `cancelled_by: PROVIDER`, the driver-not-found reason `011` and `RIDE_CANCELLED`. This applies to on-demand and scheduled rides.

### 8. Issue and Grievance Management (IGM)

IGM applies to both on-demand and scheduled rides, usually after the ride is completed. Two protocol versions are supported:

- **IGM 1.0.0:** the issue is opened, processed, resolved and closed. It may also follow a seller cancellation.
- **IGM 2.0.0:** adds a fuller resolution cycle. Three paths exist:
  - **Full cycle:** more information is requested and provided, the resolution is accepted, and the issue is resolved and closed.
  - **No action needed:** the ride provider resolves it without asking for more information.
  - **Rejected and escalated:** the rider rejects the first resolution and escalates it as a grievance.

The process steps are described in [Issue and Grievance Management](#issue-and-grievance-management).
