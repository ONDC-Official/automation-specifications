# Metro

---

## Overview

Metro covers ticket, pass and Metro Card sales for urban metro rail. Each metro operator manages its own network, stations, fares, validity rules and cancellation policy.

ONDC lets consumer apps and metro operators connect through one open protocol, so neither side has to build separate integrations. A consumer app joins the network once and can sell tickets and passes from any participating metro operator. An operator joins once and becomes available to every participating consumer app.

The metro operator stays responsible for the journey itself: issuing the ticket or pass, the QR code used at the gates, check-in and check-out, refunds and settlement. ONDC standardizes how apps search stations and fares, get a quote, buy, show the QR ticket, cancel, change the exit station and top up a Metro Card.

This page covers ONDC:TRV11 version 2.1.0 for Metro and Metro-Wallet (Metro Card). The products are the Single Journey Ticket (SJT), Round Journey Ticket (RJT), passes (daily, weekly, monthly), and Metro Card purchase and recharge.

This page explains the use case from a business and product view. The technical flows and payloads are in the API Walkthrough tab.

---

## Participants

| Participant | What This Means |
|---|---|
| Consumer App (BAP) | The app the passenger uses. It lets the passenger look for stations and fares, buy tickets or passes, pay, show the QR code, cancel and raise a complaint. In the 2.1.0 flows it collects the payment. |
| Metro Operator (BPP) | The company that runs the metro service. It offers tickets, passes and fares, issues the QR tickets, reports check-in and check-out, and processes cancellations and refunds. |
| Gateway | The network service that passes the passenger's search to all registered metro operators. After the search, the consumer app and the operator talk to each other directly. |

---

## The User Journey

The passenger searches for a trip between two stations, picks the number of tickets, pays, receives QR tickets, and travels. The tickets move to checked in and checked out as the passenger passes the gates.

```
[Search Stations] ───► [Compare Fares] ───► [Select Tickets] ───► [Provide Passenger Details & Pay Terms] ───► [Confirm & Pay] ───► [QR Ticket Issued] ───► [Check-in] ───► [Check-out]
```

```mermaid
sequenceDiagram
    participant P as Passenger
    participant BAP as Consumer App (BAP)
    participant GW as Gateway
    participant BPP as Metro Operator (BPP)
    P->>BAP: Enter start and end station
    BAP->>GW: /search (station pair)
    GW->>BPP: /search (station pair)
    BPP-->>BAP: /on_search (tickets, fares, route)
    P->>BAP: Choose ticket and count
    BAP->>BPP: /select (ticket, count)
    BPP-->>BAP: /on_select (fare quote)
    BAP->>BPP: /init (passenger, payment terms)
    BPP-->>BAP: /on_init (final quote, terms)
    P->>BAP: Pay
    BAP->>BPP: /confirm (payment done)
    BPP-->>BAP: /on_confirm (QR tickets)
    BPP-->>BAP: /on_status (checked in)
    BPP-->>BAP: /on_status (checked out, completed)
```

The journey has these stages:

### 1. Station Search

The passenger tells the consumer app where to travel. A city-wide search without stations returns the full catalogue of tickets, passes and Metro Card items (see Master Search under Additional Scenarios).

| Field | Key | Type / Values |
|---|---|---|
| City | context.location.city.code | Text, e.g. std:011 |
| Transport type | fulfillment.vehicle.category | METRO |
| Start station | stops[type=START].location.descriptor.code | Station code |
| End station | stops[type=END].location.descriptor.code | Station code |
| Payment collector | payment.collected_by | BAP |
| BAP terms | tags (BAP_TERMS) | Buyer finder fee, static terms, delay interest |

Network interaction:

- **/search**: The consumer app sends the station pair to the Gateway, which passes it to registered metro operators.
- **/on_search**: Each operator replies with its ticket options, fares, route and stops, validity, quantity limits and operator terms.

### 2. Ticket Options and Fare Comparison

The consumer app shows the replies so the passenger can compare. No new input is needed. Options include:

- Single Journey Ticket (SJT) and Round Journey Ticket (RJT), with a price and a validity period
- The route and the stops between the two stations
- The minimum and maximum number of tickets per booking
- Links for live data such as GTFS and wallet balance check (ADDITIONAL_APIS)

### 3. Ticket Selection and Fare Quote

The passenger picks a ticket type and the number of tickets and gets a firm quote.

| Field | Key | Type / Values |
|---|---|---|
| Operator | provider.id | Text |
| Ticket type | items[].id | Text, from the search reply |
| Number of tickets | items[].quantity.selected.count | Number, within the operator's limits |

Network interaction:

- **/select**: The consumer app sends the chosen ticket and count.
- **/on_select**: The operator returns the quote with its breakup (base fare, CGST, SGST, surcharge), one trip fulfillment, one ticket fulfillment per ticket, and cancellation terms.

### 4. Passenger Details and Payment Terms

The passenger gives the details needed to book and the consumer app states how the fare will be paid. In 2.1.0 the consumer app collects the payment before the order is confirmed.

| Field | Key | Type / Values |
|---|---|---|
| Passenger name | billing.name | Text |
| Passenger email | billing.email | Text |
| Passenger phone | billing.phone | Text |
| Payment collector | payments[].collected_by | BAP |
| Payment status | payments[].status | NOT_PAID |
| Payment type | payments[].type | PRE_ORDER |
| BAP terms | tags (BAP_TERMS) | Fee, settlement and legal terms |

Network interaction:

- **/init**: The consumer app sends the passenger, billing and payment details.
- **/on_init**: The operator returns the draft order with the payment ID, final quote, cancellation terms and operator terms (BPP_TERMS), including settlement details.

### 5. Payment and QR Ticket Issue

The passenger pays in the consumer app. The consumer app confirms the order with the payment details, and the operator issues one QR ticket per ticket.

| Field | Key | Type / Values |
|---|---|---|
| Payment ID | payments[].id | From /on_init |
| Payment status | payments[].status | PAID |
| Transaction details | payments[].params | transaction_id, currency, amount |
| Terms | tags (BAP_TERMS, BPP_TERMS) | Settlement window and basis added |

Network interaction:

- **/confirm**: The consumer app confirms the order with the payment details.
- **/on_confirm**: The operator returns the active order with the order ID, ticket fulfillments, the QR code on each ticket (type QR, token, valid_to, status UNCLAIMED) and the ticket number.

### 6. Travel, Check-in and Check-out

The operator reports the ticket state as the passenger passes the gates. No passenger input is needed.

| State | Meaning |
|---|---|
| ACTIVE | Ticket issued; QR not yet used (QR status UNCLAIMED) |
| CHECKED_IN | Passenger entered through the entry gate |
| CHECKED_OUT | Passenger exited; order COMPLETED (QR status CLAIMED) |
| CANCELLED | Ticket cancelled |

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 40, "rankSpacing": 50, "padding": 14}}}%%
flowchart LR
    A("<b>1. ACTIVE</b><br/>QR ticket issued")
    B("<b>2. CHECKED_IN</b><br/>Passed the entry gate")
    C("<b>CHECKED_OUT</b><br/>Exited, order completed")
    X("<b>CANCELLED</b><br/>Ticket or order cancelled")
    A --> B
    B --> C
    A -. "cancel" .-> X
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

The solid arrows are the normal journey. The dotted arrow is the cancellation exception. The order status is ACTIVE until check-out, then COMPLETED.

Network interaction:

- **/on_status** (unsolicited): The operator pushes CHECKED_IN and CHECKED_OUT as they happen.
- **/status** and **/on_status**: The consumer app can ask for the latest order status at any time, using the order ID or the reference ID.

---

## Additional Scenarios

### Master Search (Catalogue)

A search with only the country and METRO, no city and no stations, returns the whole catalogue: SJT and RJT tickets, Daily, Weekly and Monthly passes, and Metro Card purchase and recharge items. Fares for tickets are given later, in the station-pair search.

### Unlimited Passes

The passenger buys a Daily, Weekly or Monthly pass. The pass fulfillment (type PASS) carries the passenger credential (customer.person.creds, e.g. AADHAAR). The flow is select, init and confirm as for tickets, and the operator returns a QR code on the pass.

```
[Choose Pass] ───► [Give Credential] ───► [Pay] ───► [QR Pass Issued]
```

### Change of End Station

After booking, the passenger can change the exit station. The new fare may be higher and the difference is paid after the journey (POST_FULFILLMENT).

```
[Change Request] ───► [Soft Update: New Fare] ───► [Confirm Update] ───► [Pay Difference]
```

- **/update** (SOFT_UPDATE, order.fulfillments): The consumer app sends the new END stop.
- **/on_update**: The operator returns the revised stops and quote; the old end stop becomes an intermediate stop.
- **/update** (CONFIRM_UPDATE): The passenger accepts. The operator replies with a second payment (NOT_PAID, POST_FULFILLMENT).
- **/update** (order.payments) and **/on_update**: The consumer app reports the payment (PAID) and the operator confirms it.

### Cancellation by Passenger

```
[Cancel Request] ───► [Soft Cancel: Review Charges] ───► [Confirm Cancel] ───► [Order Cancelled]
```

- **/cancel** (SOFT_CANCEL): The consumer app asks what cancelling would cost.
- **/on_cancel**: The operator returns the cancellation charges and refund (order status SOFT_CANCEL).
- **/cancel** (CONFIRM_CANCEL): The passenger accepts.
- **/on_cancel**: The operator cancels the order (CANCELLED) and returns the final quote with the refund.

### Partial Cancellation

The passenger cancels one ticket of a multi-ticket order. The consumer app sends **/update** (order.fulfillments) naming the ticket, first as SOFT_CANCEL to see the refund, then as CONFIRM_CANCEL. The operator answers with **/on_update**, reduces the item count, and shows that ticket as CANCELLED.

### Technical Cancellation

Either side can cancel for a technical reason, using cancellation reason 000, with the same soft then confirm steps. The consumer app can use /status first to check the order. Neither side keeps an orphan booking.

### Delayed Cancellation

The operator needs time to decide. The consumer app sends **/cancel** (CONFIRM_CANCEL) and **/on_cancel** returns the order as CANCELLATION_INITIATED. Later the operator decides:

- **Accepted**: an unsolicited **/on_update** returns the order as CANCELLED with the refund.
- **Rejected**: an unsolicited **/on_status** returns the order as COMPLETED with a note that the cancellation was rejected.

### Offline Cancellation by Operator

The operator cancels a confirmed order on its own side, for example at the station. It sends an unsolicited **/on_cancel** with status CANCELLED, cancelled_by PROVIDER and the refund.

### Metro Card Purchase

The passenger buys a new Metro Card. The consumer app searches the wallet catalogue (category WALLET_MANAGEMENT), then runs select, init and confirm with the PASS fulfillment. The quote includes base fare, convenience fee, taxes and any offer. **/on_confirm** returns the card identifier (CARD_IDENTIFIER) and a QR code.

### Metro Card Recharge

The passenger tops up an existing card. There is no select step. The passenger enters the card identifier and the amount in **/init** (fulfillment type ONLINE, item price.value). The operator states the allowed step in the PRICE_INFO tag (STEP_VALUE); the amount must be a multiple of it. After payment, **/on_confirm** returns the order as COMPLETED.

### Balance Check

Metro Card balance check flows (search, on_search, confirm, on_confirm) exist for both success and failure, but are not in the active 2.1.0 flow list [verify].

---

## Issue and Grievance Management

A passenger can raise a complaint about the ticket, fare or payment through the consumer app. The app passes it to the operator using the network's Issue and Grievance Management (IGM 1.0.0) process:

- **Register**: The passenger raises the issue in the consumer app [/issue].
- **Process**: The operator acknowledges and investigates it [/on_issue].
- **Resolve**: The operator shares the outcome, such as a refund [/on_issue_status].
- **Close or escalate**: The passenger checks the status [/issue_status], then accepts the resolution and the issue is closed, or rejects it and escalates it as a grievance.

---

## Detailed Protocol Flows

The flows are grouped by purpose. `search` goes through the Gateway; all other calls go directly between the consumer app (BAP) and the metro operator (BPP).

### 1. Ticket Purchase and Journey

- `/search`, `/on_search`: `START` and `END` stops with station codes, `vehicle.category` `METRO`; the reply has items `SJT` and `RJT`, a `TRIP` fulfillment with the stops, and `BPP_TERMS`.
- `/select`, `/on_select`: item and count; quote with `BASE_FARE`, `TAX` (`CGST`, `SGST`) and `OTHER_CHARGES` (`SURCHARGE`); one `TICKET` fulfillment per ticket.
- `/init`, `/on_init`: billing and payment (`BAP`, `NOT_PAID`, `PRE_ORDER`).
- `/confirm`, `/on_confirm`: payment `PAID`; order `ACTIVE`; QR `authorization` on each ticket.
- `/on_status` (unsolicited): `CHECKED_IN`, then `CHECKED_OUT` with order `COMPLETED`.

### 2. Catalogue and Passes

- **Master search:** `/search` with no stops; `/on_search` returns tickets, passes and wallet items.
- **Unlimited passes:** `/select`, `/init`, `/confirm` with a `PASS` fulfillment and a credential (`AADHAAR`).

### 3. Order Changes

- **End station change:** `/update` with `SOFT_UPDATE` then `CONFIRM_UPDATE` on `order.fulfillments`, then `/update` on `order.payments` for the `POST_FULFILLMENT` payment.
- **Partial cancellation:** `/update` on `order.fulfillments` with `SOFT_CANCEL` then `CONFIRM_CANCEL`.

### 4. Cancellation Flows

- **Passenger cancellation:** `/cancel` `SOFT_CANCEL`, then `CONFIRM_CANCEL`; `/on_cancel` returns `SOFT_CANCEL` then `CANCELLED` with refund.
- **Technical cancellation:** same steps with reason `000`.
- **Delayed cancellation:** `/on_cancel` returns `CANCELLATION_INITIATED`; then `/on_update` (accepted, `CANCELLED`) or `/on_status` (rejected, `COMPLETED`).
- **Offline cancellation:** unsolicited `/on_cancel` with `cancelled_by` `PROVIDER`.

### 5. Metro Card (Wallet)

- **Purchase:** `/select`, `/on_select`, `/init`, `/on_init`, `/confirm`, `/on_confirm`; card identifier returned.
- **Recharge:** `/init`, `/on_init`, `/confirm`, `/on_confirm`; amount in `/init`, multiple of `STEP_VALUE`.

### 6. Issue and Grievance Management (IGM 1.0.0)

The issue is opened, processed, resolved and closed. The steps are described in [Issue and Grievance Management](#issue-and-grievance-management).
