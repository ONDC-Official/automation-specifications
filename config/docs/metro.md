# Metro

---

## Overview

Metro covers ticket sales for metro rail networks. A passenger picks a start and end station, buys one or more tickets, receives a QR ticket and uses it at the gate. Each metro operator manages its own network, fares, ticket validity and cancellation policy.

ONDC lets consumer apps and metro operators connect through one open protocol, so neither side has to build separate integrations. A consumer app joins the network once and can sell tickets from any participating metro operator. A metro operator joins once and becomes available to every participating consumer app.

The metro operator stays responsible for the journey itself: the network and station list, fares, QR ticket generation, gate validation, refunds and support. ONDC standardizes how apps discover the network, search fares between stations, buy tickets, check ticket status, cancel and raise issues.

This page covers ONDC:TRV11 version 2.0.0 for metro (vehicle category METRO). The tickets are the Single Journey Ticket (SJT) and the Return Journey Ticket (RJT), and the item categories are TICKET and PASS.

This page explains the use case from a business and product view. The technical flows and payloads are in the API Walkthrough tab.

---

## Participants

| Participant | What This Means |
|---|---|
| Consumer App (BAP) | The app the passenger uses. It lets the passenger look up stations, compare fares, buy tickets, collect the payment, show the QR ticket, cancel and raise a complaint. |
| Metro Operator (BPP) | The metro operator or its platform. It owns the network, stations, fares and tickets, issues the QR ticket, keeps the app informed and handles cancellations and refunds. |
| Gateway | The network service that passes the passenger's search to registered metro operators. After the search, the consumer app and the operator talk to each other directly. |

---

## The User Journey

The passenger searches for a metro trip between two stations, chooses the ticket and quantity, pays, receives a QR ticket and travels.

```
[Search Network] ───► [Search Fare] ───► [Select Tickets] ───► [Provide Details & Payment Terms] ───► [Pay & Confirm] ───► [QR Ticket Issued] ───► [Travel] ───► [Journey Completed]
```

```mermaid
sequenceDiagram
    participant P as Passenger
    participant BAP as Consumer App (BAP)
    participant GW as Gateway
    participant BPP as Metro Operator (BPP)
    P->>BAP: Choose city or stations
    BAP->>GW: /search (city or station pair)
    GW->>BPP: /search (city or station pair)
    BPP-->>BAP: /on_search (stations, routes, fares)
    P->>BAP: Choose ticket and quantity
    BAP->>BPP: /select (ticket, quantity)
    BPP-->>BAP: /on_select (fare quote)
    BAP->>BPP: /init (billing, payment terms)
    BPP-->>BAP: /on_init (final quote, terms)
    P->>BAP: Pay
    BAP->>BPP: /confirm (payment done)
    BPP-->>BAP: /on_confirm (order, QR tickets)
    BAP->>BPP: /status (ticket status)
    BPP-->>BAP: /on_status (QR used or unused)
    BPP-->>BAP: /on_status (journey completed)
```

The journey has these stages:

### 1. Network and Fare Search

The passenger looks up the metro network or the fare between two stations. A search by city returns the full network. A search with a start and an end station returns the tickets and fares for that trip. The contract also describes a variant where the trip is searched by GPS coordinates.

| Field | Key | Type / Values |
|---|---|---|
| City | context.location.city.code | Text, e.g. std:080, or * for all cities |
| Vehicle category | fulfillment.vehicle.category | METRO |
| Start station | stops[type=START].location.descriptor.code | Station code from the network search (for a fare search) |
| End station | stops[type=END].location.descriptor.code | Station code from the network search (for a fare search) |
| Payment collector | payment.collected_by | BAP |
| Buyer finder fee | payment tags (BUYER_FINDER_FEES) | Fee type and percentage |
| Settlement terms | payment tags (SETTLEMENT_TERMS) | Delay interest, static terms |

Network interaction:

- **/search**: The consumer app sends the request to the Gateway, which passes it to registered metro operators. The operator is not named in the first search.
- **/on_search** (network): The operator replies with its categories (TICKET, PASS), operating hours, metro lines with ordered stops (start, intermediate, transit or interchange, end), station codes and a link to the GTFS schedule feed. The app should keep the station codes for later fare searches.
- **/on_search** (fare): The operator replies with the ticket items for the chosen stations, such as SJT or RJT, with price, minimum and maximum quantity, validity and the trip stops.

### 2. Ticket Selection and Fare Quote

The passenger picks a ticket type and how many tickets to buy. The operator creates one trip per ticket and returns a firm quote.

| Field | Key | Type / Values |
|---|---|---|
| Operator | provider.id | Text |
| Ticket | items[].id | Text, from the search reply |
| Quantity | items[].quantity.selected.count | Number, within the minimum and maximum of the item |

Network interaction:

- **/select**: The consumer app sends the chosen ticket and quantity.
- **/on_select**: The operator returns the quote with the base fare breakup, one trip per ticket, the cancellation terms and the schedule link.

### 3. Passenger Details and Payment Terms

The passenger gives the billing details and the consumer app agrees the payment terms. In 2.0.0 the payment is collected by the consumer app (BAP) before the order is confirmed.

| Field | Key | Type / Values |
|---|---|---|
| Billing details | billing | Buyer details such as name [verify] |
| Payment collector | payments[].collected_by | BAP |
| Payment status | payments[].status | NOT-PAID |
| Payment type | payments[].type | PRE-ORDER |
| Buyer finder fee | payment tags (BUYER_FINDER_FEES) | Fee type and percentage |
| Settlement terms | payment tags (SETTLEMENT_TERMS) | Amount, window, type, delay interest, arbitration, court jurisdiction, static terms |

Network interaction:

- **/init**: The consumer app sends the billing and payment details.
- **/on_init**: The operator returns the draft order with the final payment terms and quote.

### 4. Payment and Order Confirmation

The consumer app collects the payment from the passenger and then confirms the order.

| Field | Key | Type / Values |
|---|---|---|
| Payment reference | payments[].id | Text |
| Payment status | payments[].status | PAID |
| Amount and currency | payments[].params | Amount equal to the quote, currency INR |

Network interaction:

- **/confirm**: The consumer app confirms the order with the payment details.
- **/on_confirm**: The operator creates the order (status ACTIVE) and returns a QR ticket for each trip, with the token, its validity and its status (UNCLAIMED). The reply must arrive within the time-to-live (PT30S by default). A late reply is handled with the technical cancellation scenario.

### 5. Ticket Status and Journey

The passenger shows the QR ticket at the gate. The operator keeps the consumer app updated. No new passenger input is needed.

| State | Meaning |
|---|---|
| ACTIVE (QR UNCLAIMED) | Order confirmed; QR ticket issued and not yet used |
| ACTIVE (QR CLAIMED) | QR ticket used at the gate |
| COMPLETED | Journey completed |
| CANCELLED | Order cancelled, in full or in part |

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 40, "rankSpacing": 50, "padding": 14}}}%%
flowchart LR
    A("<b>1. ACTIVE (QR UNCLAIMED)</b><br/>Order confirmed, QR issued")
    B("<b>2. ACTIVE (QR CLAIMED)</b><br/>QR used at the gate")
    C("<b>COMPLETED</b><br/>Journey completed")
    X("<b>CANCELLED</b><br/>Order or ticket cancelled")
    A --> B
    B --> C
    A -. "passenger, operator or technical cancellation" .-> X
    classDef main fill:#ffffff,stroke:#64748b,stroke-width:2px,color:#1e293b
    classDef done fill:#e6f4ec,stroke:#2f855a,stroke-width:2px,color:#1e293b
    classDef soft fill:#f1f5f9,stroke:#64748b,stroke-width:2px,stroke-dasharray:4 3,color:#1e293b
    classDef cancel fill:#fbeaea,stroke:#c0504d,stroke-width:2px,color:#1e293b
    class A,B main
    class C done
    class X cancel
    linkStyle 0,1 stroke:#64748b,stroke-width:2px
    linkStyle 2 stroke:#c0504d,stroke-width:1.5px
```

The solid arrows are the normal journey. The dotted arrow is the cancellation exception. Cancellation can cover the whole order or a single ticket (see Cancellation under Additional Scenarios).

Network interaction:

- **/status** and **/on_status**: The consumer app can ask for the latest order and ticket status at any time.
- **/on_status** (unsolicited): The operator pushes an update when the journey is completed.

---

## Additional Scenarios

### Return Journey Ticket

For a return trip the fare search returns a Return Journey Ticket (RJT) instead of a Single Journey Ticket (SJT). The rest of the booking follows the standard journey.

### Booking Without Network Search

A consumer app that already holds the station codes can start at the fare search and skip the network search and the selection step. It then goes to /init with the passenger input.

### Cancellation by Passenger

```
[Cancel Request] ───► [Soft Cancel: Review Terms] ───► [Confirm Cancel] ───► [Order Cancelled & Refund]
```

- **/cancel** (SOFT_CANCEL): The consumer app asks what cancelling would cost.
- **/on_cancel**: The operator returns the cancellation terms and refund.
- **/cancel** (CONFIRM_CANCEL): The passenger accepts and the consumer app confirms. A cancellation reason is sent.
- **/on_cancel**: The operator cancels the order and returns the final order. The contract also shows the consumer app confirming the refund and the operator acknowledging it [verify].

### Partial Cancellation

The passenger cancels one ticket of an order. The consumer app sends **/update** with SOFT_CANCEL for that trip, the operator replies with **/on_update** carrying the terms, then **/update** with CONFIRM_CANCEL and a final **/on_update**. One trip is handled at a time.

### Technical Cancellation

If /on_confirm does not arrive within the time-to-live, the consumer app checks with **/status** and then cancels with **/cancel** (CONFIRM_CANCEL) using reason code 000, so that neither side keeps an orphan order.

### Cancellation by Metro Operator

The operator can cancel an order outside the app, for example at the counter or for an operational reason. It tells the consumer app with an unsolicited **/on_cancel**.

---

## Issue and Grievance Management

A passenger can raise a complaint about a ticket or a payment through the consumer app. The app passes it to the operator using the network's Issue and Grievance Management process (IGM 1.0.0 and IGM 2.0.0 are both covered):

- **Register**: The passenger raises the issue in the consumer app [/issue].
- **Process**: The operator acknowledges and investigates it, and may ask for more information [/on_issue].
- **Resolve**: The operator shares the outcome, such as a refund [/on_issue_status in IGM 1.0.0, /on_issue in IGM 2.0.0].
- **Close or escalate**: The passenger checks the status [/issue_status in IGM 1.0.0], then accepts the resolution and the issue is closed, or rejects it and escalates it as a grievance.

---

## Detailed Protocol Flows

The flows are grouped by purpose. `search` goes through the Gateway; all other calls go directly between the consumer app (BAP) and the metro operator (BPP).

### 1. Network Discovery

- **Catalog search:** `/search` with `fulfillment.vehicle.category = METRO`, payment collector `BAP` and the buyer finder fee and settlement tags. `/on_search` returns categories, `ROUTE` fulfillments with ordered stops (`START`, `INTERMEDIATE_STOP`, `TRANSIT_STOP`, `END`), station codes, payment terms and the `GTFS` schedule tag.
- **Fare search:** same request with `START` and `END` stops. `/on_search` returns items (`SJT` or `RJT`) with price, quantity limits, validity and `TRIP` fulfillments.
- **GPS-based search:** the contract also describes searching with GPS coordinates for the start and end points [verify].

### 2. Ticket Purchase and Journey

- `/select`, `/on_select`: chosen item and quantity; quote with `BASE_FARE` breakup, one `TRIP` per ticket, cancellation terms.
- `/init`, `/on_init`: billing and payment (`BAP`, `NOT-PAID`, `PRE-ORDER`) with buyer finder fee and settlement terms.
- `/confirm`, `/on_confirm`: payment `PAID`; order `ACTIVE` with a QR `authorization` per trip (token, validity, `UNCLAIMED`).
- `/status`, `/on_status`: current order and QR state (`UNCLAIMED`, `CLAIMED`); unsolicited `/on_status` with order `COMPLETED` at journey end.

### 3. Cancellation Flows

- **Cancellation by passenger:** `/cancel` with `SOFT_CANCEL` returns `/on_cancel` with terms and refund. `/cancel` with `CONFIRM_CANCEL` returns `/on_cancel` with the cancelled order.
- **Partial cancellation:** `/update` with `SOFT_CANCEL` and then `CONFIRM_CANCEL` for one trip, each answered by `/on_update`.
- **Technical cancellation:** late `/on_confirm`, then `/status`, then `/cancel` with `CONFIRM_CANCEL` and reason `000`.
- **Cancellation by operator:** an unsolicited `/on_cancel`.

### 4. Issue and Grievance Management (IGM 1.0.0 and 2.0.0)

The issue is opened, processed, resolved and closed. In the 2.0.0 variants the operator can ask for more information, and the passenger can reject the resolution and escalate. The steps are described in [Issue and Grievance Management](#issue-and-grievance-management).
