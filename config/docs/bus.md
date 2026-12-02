# Intra-city Bus

---

## Overview

Intra-city bus covers ticket sales for city bus services run by transit operators and bus aggregators. Each operator manages its own routes, stops, schedules, fares and ticket validation.

ONDC lets passenger apps and bus operators connect through one open protocol, so neither side has to build separate integrations. A passenger app joins the network once and can sell tickets from any participating operator. An operator joins once and becomes available to every participating passenger app.

The operator stays responsible for the service itself: publishing routes and stops, setting fares, issuing the ticket, handling cancellations and refunds, and settling payment. ONDC standardizes how apps discover routes, get a fare quote, buy tickets, check order status and cancel, and how they raise issues.

This page covers ONDC:TRV11 version 2.0.0 for the intra-city bus service (vehicle category BUS), with code based and GPS based discovery. The ticket type is the Single Journey Ticket (SJT).

This page explains the use case from a business and product view. The technical flows and payloads are in the API Walkthrough tab.

---

## Participants

| Participant | What This Means |
|---|---|
| Passenger App (BAP) | The app the passenger uses. It lets the passenger browse routes and stops, choose the number of tickets, pay, check the order, cancel and raise a complaint. It collects the payment in the standard flow. |
| Bus Operator (BPP) | The transit operator or aggregator platform. It publishes routes, stops and fares, issues the ticket, keeps the app informed about the order and handles cancellations and refunds. |
| Gateway | The network service that passes the passenger's search to all registered bus operators. After the search, the passenger app and the operator talk to each other directly. |

---

## The User Journey

The passenger looks for bus routes in a city or between two stops, picks a route and the number of tickets, sees the fare, pays and receives the ticket.

```
[Search Routes] ───► [View Routes & Stops] ───► [Select Tickets] ───► [Provide Details & Payment Terms] ───► [Pay & Confirm] ───► [Ticket Issued] ───► [Check Status]
```

```mermaid
sequenceDiagram
    participant P as Passenger
    participant BAP as Passenger App (BAP)
    participant GW as Gateway
    participant BPP as Bus Operator (BPP)
    P->>BAP: Enter city or from and to stops
    BAP->>GW: /search (route request)
    GW->>BPP: /search (route request)
    BPP-->>BAP: /on_search (routes, stops)
    P->>BAP: Choose route and tickets
    BAP->>BPP: /select (item, ticket count)
    BPP-->>BAP: /on_select (trip, fare quote)
    BAP->>BPP: /init (billing, payment terms)
    BPP-->>BAP: /on_init (cancellation terms)
    P->>BAP: Pay for tickets
    BAP->>BPP: /confirm (payment done)
    BPP-->>BAP: /on_confirm (order id, ticket active)
    BAP->>BPP: /status (latest order)
    BPP-->>BAP: /on_status (order state)
    BPP-->>BAP: /on_status (unsolicited update)
```

The journey has these stages:

### 1. Route Search

The passenger tells the passenger app where to travel. The search can be for all bus routes of a city (catalog), or for routes between a start stop and an end stop. The start and end can be given as stop codes (code based) or as GPS coordinates (GPS based).

| Field | Key | Type / Values |
|---|---|---|
| City | city.code | Text, e.g. std:080 |
| Vehicle category | fulfillment.vehicle.category | BUS |
| Start stop | stops[type=START].location | Stop code (code based) or gps (GPS based) [verify] (when searching between two stops) |
| End stop | stops[type=END].location | Stop code (code based) or gps (GPS based) [verify] (when searching between two stops) |
| Payment collector | payments[].collected_by | BAP |
| Buyer finder fee | payment tags (BUYER_FINDER_FEES) | BUYER_FINDER_FEES_TYPE (percent), BUYER_FINDER_FEES_PERCENTAGE |
| Settlement terms | payment tags (SETTLEMENT_TERMS) | DELAY_INTEREST, STATIC_TERMS |

Network interaction:

- **/search**: The passenger app sends the route request to the Gateway, which passes it to registered bus operators.
- **/on_search**: Each operator replies with its catalog: routes (fulfillment type ROUTE) with ordered stops and GPS positions, route details and payment terms.

### 2. Routes and Stops

The passenger app shows the replies so the passenger can choose. No new passenger input is needed at this stage. The catalog includes:

- The operator (provider) and the ticket item offered
- Routes with the route id (ROUTE_ID) and direction (ROUTE_DIRECTION), such as UP
- Stops in order, each marked as START, INTERMEDIATE_STOP or END, with a stop code, name and GPS position
- Payment terms: who collects the payment and the buyer finder fee

### 3. Ticket Selection and Fare Quote

The passenger picks a route and the number of tickets, and gets a firm fare quote.

| Field | Key | Type / Values |
|---|---|---|
| Operator | provider.id | Text, from the search reply |
| Ticket item | items[].id | Text, from the search reply |
| Number of tickets | items[].quantity.selected.count | Number, e.g. 2 |

Network interaction:

- **/select**: The passenger app sends the chosen item and ticket count.
- **/on_select**: The operator returns the trip (fulfillment type TRIP) with route details and operating hours, the ticket details (SJT, validity), and the fare quote with its breakup (BASE_FARE).

### 4. Passenger Details and Payment Terms

The passenger gives the details needed for the order and agrees the payment terms. The passenger app collects the payment (BAP), before the order is confirmed.

| Field | Key | Type / Values |
|---|---|---|
| Billing name | billing.name | Text |
| Billing email | billing.email | Text |
| Billing phone | billing.phone | Text |
| Payment collector | payments[].collected_by | BAP |
| Payment type | payments[].type | PRE-ORDER |
| Payment status | payments[].status | NOT-PAID |
| Settlement terms | payment tags (SETTLEMENT_TERMS) | SETTLEMENT_TYPE, SETTLEMENT_WINDOW, SETTLEMENT_BASIS, MANDATORY_ARBITRATION, COURT_JURISDICTION, DELAY_INTEREST, STATIC_TERMS, SETTLEMENT_AMOUNT |

Network interaction:

- **/init**: The passenger app sends the billing and payment details.
- **/on_init**: The operator returns the draft order with the cancellation terms (for example, free cancellation within a time window).

### 5. Payment and Ticket Issue

The passenger pays in the passenger app. The app then confirms the order with the payment details.

| Field | Key | Type / Values |
|---|---|---|
| Payment status | payments[].status | PAID |
| Payment reference | payments[].params | amount, currency, transaction_id |

Network interaction:

- **/confirm**: The passenger app confirms the order after payment.
- **/on_confirm**: The operator confirms the order and returns the order id, the ticket details, the quote, the cancellation terms and the settlement account details. The order status is ACTIVE.

### 6. Order Status

The operator keeps the app updated. The passenger app can ask for the latest order at any time. No new passenger input is needed.

| State | Meaning |
|---|---|
| ACTIVE | Order confirmed and ticket valid |
| SOFT_CANCEL | Cancellation terms shown; order not yet cancelled |
| CANCELLED | Order cancelled |

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 40, "rankSpacing": 50, "padding": 14}}}%%
flowchart LR
    A("<b>1. ACTIVE</b><br/>Order confirmed, ticket valid")
    S("<b>SOFT_CANCEL</b><br/>Cancellation terms shown")
    X("<b>CANCELLED</b><br/>Order cancelled")
    A -. "cancel request" .-> S
    S -. "cancel confirmed" .-> X
    A -. "technical cancellation" .-> X
    classDef main fill:#ffffff,stroke:#64748b,stroke-width:2px,color:#1e293b
    classDef done fill:#e6f4ec,stroke:#2f855a,stroke-width:2px,color:#1e293b
    classDef soft fill:#f1f5f9,stroke:#64748b,stroke-width:2px,stroke-dasharray:4 3,color:#1e293b
    classDef cancel fill:#fbeaea,stroke:#c0504d,stroke-width:2px,color:#1e293b
    class A main
    class S soft
    class X cancel
    linkStyle 0,1,2 stroke:#c0504d,stroke-width:1.5px
```

The order starts in ACTIVE after /on_confirm. The dotted arrows are the cancellation paths, described under Additional Scenarios.

Network interaction:

- **/status** and **/on_status**: The passenger app asks for the latest order and the operator returns its current state.
- **/on_status** (unsolicited): The operator can push the current order state without a request.

---

## Additional Scenarios

### Cancellation by Passenger

The passenger first checks what cancelling would cost, then confirms.

```
[Cancel Request] ───► [Soft Cancel: Review Terms and Refund] ───► [Confirm Cancel] ───► [Order Cancelled]
```

- **/cancel** (SOFT_CANCEL): The passenger app sends the order id and a cancellation reason.
- **/on_cancel**: The operator returns the order in SOFT_CANCEL with the cancellation terms, a link to the cancellation policy and the refund amount.
- **/cancel** (CONFIRM_CANCEL): The passenger accepts and the app confirms. [verify: the contract uses the same request shape as the soft cancel; the confirm step is distinguished by the descriptor code]
- **/on_cancel**: The operator cancels the order and returns the final order.

### Technical Cancellation

Sometimes the operator confirms the order but the passenger app does not receive /on_confirm in time (the response arrives after the TTL, so it is rejected with a NACK). The app then asks with /status, finds the order ACTIVE, and cancels it with reason code 000 so that neither side keeps an orphan order. The operator returns the order as CANCELLED with a zero fare, so the passenger is not charged.

### Code Based and GPS Based Discovery

The same booking flow works for both. In code based discovery the passenger searches using stop codes. In GPS based discovery the passenger searches using coordinates. After the search, both flows follow the same select, init, confirm and status steps.

---

## Issue and Grievance Management

A passenger can raise a complaint about the ticket, the fare or the payment through the passenger app. The app passes it to the bus operator using the network's Issue and Grievance Management process [verify: IGM version and flows are not part of the TRV11 2.0.0 bus flows]:

- **Register**: The passenger raises the issue in the passenger app [/issue].
- **Process**: The operator acknowledges and investigates it [/on_issue].
- **Resolve**: The operator shares the outcome, such as a refund [/on_issue_status].
- **Close or escalate**: The passenger checks the status [/issue_status], then accepts the resolution and the issue is closed, or rejects it and escalates it as a grievance.

---

## Detailed Protocol Flows

The flows are grouped by purpose. `search` goes through the Gateway; all other calls go directly between the passenger app (BAP) and the bus operator (BPP).

### 1. Route Discovery

- **City catalog:** `/search` with city code and vehicle category `BUS`; `/on_search` returns `ROUTE` fulfillments with ordered stops (`START`, `INTERMEDIATE_STOP`, `END`), stop codes and GPS, and the tags `ROUTE_ID` and `ROUTE_DIRECTION`.
- **Between two stops:** `/search` with start and end stops, as stop codes (code based) or GPS (GPS based).

### 2. Ticket Purchase and Order Status

- `/select`, `/on_select`: item `SJT`, quantity, `TRIP` fulfillment and quote (`BASE_FARE`).
- `/init`, `/on_init`: billing and payment (`BAP`, `PRE-ORDER`, `NOT-PAID`), returns cancellation terms.
- `/confirm`, `/on_confirm`: payment `PAID`, order id and status `ACTIVE`.
- `/status`, `/on_status`: latest order. `/on_status` can also be sent unsolicited.

### 3. Cancellation Flows

- **Cancellation by passenger:** `/cancel` with `SOFT_CANCEL` returns `/on_cancel` with the terms and refund, then `/cancel` with the confirm step returns the final `/on_cancel`.
- **Technical cancellation:** a delayed `/on_confirm`, then `/status` and `/cancel` with reason `000`; `/on_cancel` returns status `CANCELLED` and a zero quote.

### 4. Issue and Grievance Management

The issue is opened, processed, resolved and closed. The steps are described in [Issue and Grievance Management](#issue-and-grievance-management).
