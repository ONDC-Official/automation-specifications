# Ride-hailing

---

## Overview

Ride-hailing covers on-demand point-to-point rides offered by ride providers such as cab, auto-rickshaw and two-wheeler operators. Each ride provider manages its own fleet, drivers, fares and cancellation policy.

ONDC lets consumer apps and ride providers connect through one open protocol, so neither side has to build separate integrations. A consumer app joins the network once and can book rides from any participating ride provider. A ride provider joins once and becomes available to every participating consumer app.

The ride provider stays responsible for the ride itself: assigning the driver and vehicle, calculating the fare, running the ride, collecting payment and handling support. ONDC standardizes how apps search, get a fare quote, book, track and cancel a ride, and how they raise issues.

This page covers ONDC:TRV10 version 2.0.1. It supports on-demand rides across two vehicle categories, CAB and TWO_WHEELER, with variants that include AUTO_RICKSHAW, SEDAN, SUV and HATCHBACK.

This page explains the use case from a business and product view. The technical flows and payloads are in the API Walkthrough tab.

---

## Participants

| Participant | What This Means |
|---|---|
| Consumer App (BAP) | The app the rider uses. It lets the rider look for rides, compare fares, book, follow the ride, cancel and raise a complaint. |
| Ride Provider (BPP) | The company that owns the service. It offers vehicles and fares, assigns the driver, keeps the app informed as the ride progresses and collects the payment. |
| Gateway | The network service that passes the rider's search to all registered ride providers. After the search, the consumer app and the ride provider talk to each other directly. |

---

## The User Journey

The rider searches for a ride between a pickup and a drop point, compares vehicles and fares, books, gets a driver and follows the ride until it ends.

```
[Search Ride] ───► [Compare Fares] ───► [Select Vehicle] ───► [Provide Rider Details] ───► [Confirm Booking] ───► [Driver Assigned] ───► [Ride in Progress] ───► [Ride Ends]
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
    BPP-->>BAP: /on_status (ride completed)
```

The journey has these stages:

### 1. Ride Search

The rider tells the consumer app where to go.

| Field | Key | Type / Values |
|---|---|---|
| City | city.code | Text, e.g. std:080 |
| Pickup point | stops[type=START].location | gps, address, city, area_code |
| Drop point | stops[type=END].location | gps, address, city, area_code |
| Driver gender | agent.person.gender | FEMALE |
| Buyer finder fee | payment tags (BUYER_FINDER_FEES) | Fee type and percentage [verify] |

Network interaction:

- **/search**: The consumer app sends the ride request to the Gateway, which passes it to registered ride providers.
- **/on_search**: Each ride provider replies with its vehicle options, estimated fares, payment options and cancellation terms.

### 2. Ride Options and Fare Comparison

The consumer app shows the replies side by side so the rider can compare. No new rider input is needed at this stage. Ride options include:

- Vehicle categories and variants, such as Hatchback, Sedan, SUV, Auto-rickshaw and Two-wheeler
- A fare estimate and fare rules, such as the minimum fare
- Whether the ride is a normal pickup (`DELIVERY`) or a queue-based pickup (`SELF_PICKUP`)
- Cancellation terms

### 3. Vehicle Selection and Fare Quote

The rider picks a vehicle and gets a firm fare quote.

| Field | Key | Type / Values |
|---|---|---|
| Ride provider | provider.id | Text |
| Vehicle option | items[].id | Text, from the search reply |
| Pickup and drop | fulfillments[].stops | Same as in search [verify] |

Network interaction:

- **/select**: The consumer app sends the chosen vehicle.
- **/on_select**: The ride provider returns the fare quote with its breakup and route details.

### 4. Rider Details and Payment Terms

The rider gives the details needed to book and agrees how the fare will be paid. In 2.0.1 the fare is paid on fulfillment, collected by the ride provider (BPP) or the consumer app (BAP).

| Field | Key | Type / Values |
|---|---|---|
| Rider name | customer.person.name | Text |
| Rider phone | customer.contact.phone | Text |
| Billing name | billing.name | Text |
| Payment type | payments[].type | ON_FULFILLMENT |
| Payment collector | payments[].collected_by | BAP, BPP |

Network interaction:

- **/init**: The consumer app sends the rider, billing and payment details.
- **/on_init**: The ride provider returns the draft booking with the payment terms, final quote and cancellation terms. When the ride provider collects the payment, it can also share a payment form (see Payment Confirmation under Additional Scenarios).

### 5. Booking Confirmation and Driver Assignment

The rider confirms the booking. The ride provider assigns a driver and vehicle, either at once or shortly after.

Network interaction:

- **/confirm**: The consumer app confirms the booking.
- **/on_confirm**: The ride provider confirms the booking and replies in one of three ways:
  - **Driver assigned** (RIDE_ASSIGNED): driver name, phone and photo, vehicle details and the ride OTP.
  - **Driver to be assigned** (RIDE_CONFIRMED): driver details follow later in an unsolicited /on_status or /on_update.
  - **Self-pickup** (RIDE_CONFIRMED): only the OTP is shared, with instructions for reaching the pickup point. Driver and vehicle details are not shared.

### 6. Ride Tracking and Status

The ride provider keeps the consumer app updated, and the rider can follow the vehicle on a map. No new rider input is needed.

| State | Meaning |
|---|---|
| RIDE_CONFIRMED | Booking confirmed; driver not yet assigned |
| RIDE_ASSIGNED | Driver and vehicle assigned |
| RIDE_ENROUTE_PICKUP | Driver is on the way to the pickup point (optional) |
| RIDE_ARRIVED_PICKUP | Driver has reached the pickup point (optional) |
| RIDE_STARTED | Rider shared the OTP and the ride has started |
| RIDE_ENDED | Ride completed at the drop point |
| RIDE_CANCELLED | Ride cancelled |

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 40, "rankSpacing": 50, "padding": 14}}}%%
flowchart LR
    A("<b>1. RIDE_CONFIRMED</b><br/>Booking confirmed")
    B("<b>2. RIDE_ASSIGNED</b><br/>Driver assigned")
    C("<b>3. RIDE_ENROUTE_PICKUP</b><br/>Driver on the way (optional)")
    D("<b>4. RIDE_ARRIVED_PICKUP</b><br/>Driver at pickup (optional)")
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

The solid arrows are the normal ride. Dotted arrows are the exceptions: the self-pickup shortcut and the points where a ride can be cancelled. The "on the way" and "arrived" states are optional.

Network interaction:

- **/on_status** (unsolicited): The ride provider pushes the new ride state each time the ride moves forward.
- **/track** and **/on_track**: The consumer app asks for the vehicle location and gets the current position.
- **/status** and **/on_status**: The consumer app can ask for the latest booking status at any time.

### 7. Ride Completion and Payment

When the ride ends, the ride provider shares the final fare and the order is marked completed.

Network interaction:

- **/on_update** (unsolicited): The ride provider sends the final fare when the ride ends.
- **/on_status**: The order status becomes COMPLETED.

---

## Additional Scenarios

### Self-Pickup

For queue-based pickups such as airports or railway stations, the fulfillment type is SELF_PICKUP. Only the OTP is shared after RIDE_CONFIRMED, with no driver or vehicle details. The pickup stop may carry instructions that the consumer app must show to the rider. The ride goes from RIDE_ASSIGNED straight to RIDE_STARTED.

### Female Driver Preference

The rider can ask for a female driver. The consumer app sends the optional customer and agent gender in /search, and the rest of the booking follows the standard flow.

### Payment Confirmation (Ride Provider Collects)

When the ride provider collects the payment, it can share a payment form after /on_init. The consumer app opens the form, the rider completes the payment, and the consumer app then checks progress with /status. Once the ride provider reports the payment as done, the consumer app sends /confirm.

```
[Init & Terms] ───► [Open Payment Form] ───► [Pay] ───► [Check Status] ───► [Confirm Ride]
```

- **/init** and **/on_init**: Terms and draft booking, with a link to the payment form.
- **/status** and **/on_status**: The consumer app asks for the latest status and the ride provider confirms the payment outcome.
- **/confirm** and **/on_confirm**: The booking is confirmed.

### Driver Not Found

If no driver is available, the ride provider tells the consumer app:

- **At confirmation**: /on_confirm returns an error (90203) instead of a booking.
- **After confirmation**: the ride is automatically cancelled and a refund is shown in the quote.

### Ride Cancellation by Rider

```
[Cancel Request] ───► [Soft Cancel: Review Charges] ───► [Confirm Cancel] ───► [Ride Cancelled]
```

- **/cancel** (SOFT_CANCEL): The consumer app asks what cancelling would cost.
- **/on_cancel**: The ride provider returns the cancellation terms and refund.
- **/cancel** (CONFIRM_CANCEL): The rider accepts and the consumer app confirms.
- **/on_cancel**: The ride provider cancels the ride and returns the final booking.

### Ride Cancellation by Driver

The ride provider cancels through an unsolicited **/on_cancel** with the driver cancellation reason. The consumer app can then offer the rider a new search.

### Technical Cancellation

Either side can cancel for a technical reason, using cancellation code 000, so that neither side keeps an orphan booking.

---

## Issue and Grievance Management

A rider can raise a complaint about the ride or the payment through the consumer app. The app passes it to the ride provider using the network's Issue and Grievance Management (IGM 1.0.0) process:

- **Register**: The rider raises the issue in the consumer app [/issue].
- **Process**: The ride provider acknowledges and investigates it [/on_issue].
- **Resolve**: The ride provider shares the outcome, such as a refund [/on_issue_status].
- **Close or escalate**: The rider checks the status [/issue_status], then accepts the resolution and the issue is closed, or rejects it and escalates it as a grievance.

---

## Detailed Protocol Flows

The flows are grouped by purpose. `search` goes through the Gateway; all other calls go directly between the consumer app (BAP) and the ride provider (BPP).

### 1. Standard Ride (Driver Assigned at or after Confirmation)

- **Driver assigned at confirmation:** `/on_confirm` returns order status `ACTIVE`, ride state `RIDE_ASSIGNED`, the driver, the vehicle and the `OTP`.
- **Driver assigned after confirmation:** `/on_confirm` returns `RIDE_CONFIRMED` with no driver. Driver and vehicle details follow in an unsolicited call.
- **Common steps:**
  - `/search`, `/on_search`: pickup (`START`) and drop (`END`) stops, then the catalog.
  - `/select`, `/on_select`: the fare quote.
  - `/init`, `/on_init`: customer, billing and payment (`ON_FULFILLMENT`).
  - `/on_status` (unsolicited): `RIDE_ENROUTE_PICKUP`, `RIDE_ARRIVED_PICKUP`, `RIDE_STARTED`, `RIDE_ENDED`.
  - `/track`, `/on_track`: live location.
  - `/on_update` and `/status`, `/on_status`: final fare and order `COMPLETED`.

### 2. Ride Preferences

- **Self-pickup:** fulfillment type `SELF_PICKUP`; the OTP is shared after `RIDE_CONFIRMED`, and the ride goes straight to `RIDE_STARTED`.
- **Female driver:** `/search` carries customer and agent gender `FEMALE`.

### 3. Payment Collected by the Ride Provider

`/init` and `/on_init` carry the payment terms. The ride provider can share a payment form after `/on_init`. The consumer app then uses `/status` and `/on_status` to see the payment outcome before it sends `/confirm`.

### 4. Cancellation Flows

- **Cancellation by rider:** `/cancel` with `SOFT_CANCEL` returns `/on_cancel` with the terms and refund. `/cancel` with `CONFIRM_CANCEL` returns `/on_cancel` with status `CANCELLED` and state `RIDE_CANCELLED`.
- **Cancellation by driver:** an unsolicited `/on_cancel` with the driver cancellation reason and `RIDE_CANCELLED`.
- **Technical cancellation:** a cancellation with reason `000`.

### 5. Driver Not Found

- **At confirmation:** `/on_confirm` returns an error (`90203`) and no order.
- **After confirmation:** `/on_confirm` returns `RIDE_CONFIRMED`, then the ride is cancelled automatically with a refund in the quote.

### 6. Issue and Grievance Management (IGM 1.0.0)

The issue is opened, processed, resolved and closed. The steps are described in [Issue and Grievance Management](#issue-and-grievance-management).
