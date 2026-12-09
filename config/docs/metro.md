# Metro

---

## Overview

Metro covers ticket booking for urban metro rail networks. Each metro operator runs its own lines, stations, fares, ticket validation at the gates and refund rules. A passenger who wants to travel between two stations usually has to use the operator's own channel.

ONDC lets consumer apps and metro operators connect through one open protocol, so neither side has to build separate integrations. A consumer app joins the network once and can sell tickets of any participating metro operator. A metro operator joins once and becomes available to every participating consumer app.

The metro operator stays responsible for the journey itself: publishing routes and stations, pricing the fare, issuing the ticket and its QR code, validating the QR at the gates, and handling refunds and support. In 2.0.1 the consumer app collects the payment. ONDC standardizes how apps search stations, get a fare quote, book, check status, update the destination, cancel and raise issues.

This page covers ONDC:TRV11 version 2.0.1 for metro (vehicle category METRO). The ticket products are SJT (Single Journey Ticket) and RJT (Round Journey Ticket).

This page explains the use case from a business and product view. The technical flows and payloads are in the API Walkthrough tab.

---

## Participants

| Participant | What This Means |
|---|---|
| Consumer App (BAP) | The app the passenger uses. It lets the passenger search stations, compare fares, pay, hold the QR ticket, change the destination, cancel and raise a complaint. |
| Metro Operator (BPP) | The company that runs the metro service. It publishes routes, stations and fares, issues the ticket and QR code, validates it at the gate and handles refunds. |
| Gateway | The network service that passes the passenger's search to registered metro operators. After the search, the consumer app and the operator talk to each other directly. |

---

## The User Journey

The passenger searches for a trip between two stations, sees the fare, books and pays, receives a QR ticket and travels.

```
[Search Stations] ───► [See Fare] ───► [Select Ticket] ───► [Provide Details & Payment Terms] ───► [Pay & Confirm] ───► [QR Ticket Issued] ───► [Travel & Validate]
```

```mermaid
sequenceDiagram
    participant P as Passenger
    participant BAP as Consumer App (BAP)
    participant GW as Gateway
    participant BPP as Metro Operator (BPP)
    P->>BAP: Enter from and to station
    BAP->>GW: /search (station search)
    GW->>BPP: /search (station search)
    BPP-->>BAP: /on_search (route, ticket fares)
    P->>BAP: Choose ticket and count
    BAP->>BPP: /select (ticket, quantity)
    BPP-->>BAP: /on_select (fare quote)
    BAP->>BPP: /init (billing, payment terms)
    BPP-->>BAP: /on_init (final quote, terms)
    P->>BAP: Pay
    BAP->>BPP: /confirm (payment done)
    BPP-->>BAP: /on_confirm (ticket, QR code)
    BAP->>BPP: /status (latest order state)
    BPP-->>BAP: /on_status (ticket used, completed)
```

The journey has these stages:

### 1. Station Search

The passenger tells the consumer app where the trip starts and ends. A first search by city returns the route and its stations. A second search with the two stations returns the ticket products and fares.

| Field | Key | Type / Values |
|---|---|---|
| City | city.code | Text, e.g. std:011 |
| Vehicle category | fulfillment.vehicle.category | METRO |
| Start station | stops[type=START].location.descriptor.code | Station code (required for the fare search) |
| End station | stops[type=END].location.descriptor.code | Station code (required for the fare search) |
| Buyer finder fee | payment tags (BUYER_FINDER_FEES) | Percentage |
| Settlement terms | payment tags (SETTLEMENT_TERMS) | Delay interest, static terms |

Network interaction:

- **/search**: The consumer app sends the station search to the Gateway, which passes it to registered metro operators.
- **/on_search**: Each operator replies with its route (start, intermediate and end stops with station codes), or with ticket items and fares for the requested stations, plus payment terms and the timetable reference (GTFS).

### 2. Ticket Options and Fare Comparison

The consumer app shows what the operator offers. No new passenger input is needed. Options include:

- Single Journey Ticket (SJT) and Round Journey Ticket (RJT) with their fares
- Minimum and maximum number of tickets per booking (1 to 6 in the examples)
- Ticket category and route information
- Payment terms: collected by the consumer app, with buyer finder fee and settlement terms

The catalog also lists a PASS category; passes are not shown in the 2.0.1 flows [verify].

### 3. Ticket Selection and Fare Quote

The passenger picks a ticket and the number of travellers and gets a firm fare quote.

| Field | Key | Type / Values |
|---|---|---|
| Operator | provider.id | Text |
| Ticket | items[].id | Text, from the search reply |
| Number of tickets | items[].quantity.selected.count | Number, within the allowed minimum and maximum |

Network interaction:

- **/select**: The consumer app sends the chosen ticket and quantity.
- **/on_select**: The operator returns the fare quote with its breakup (base fare), the trip and ticket details, cancellation terms and the timetable reference.

This step is optional. The flows also run without `select` (after the fare search the consumer app goes straight to `init`).

### 4. Passenger Details and Payment Terms

The passenger gives the billing details and agrees how the fare is paid. In 2.0.1 the fare is paid before the order (PRE-ORDER) and collected by the consumer app (BAP).

| Field | Key | Type / Values |
|---|---|---|
| Billing details | billing | Name and contact [verify] |
| Ticket | items[] | Item id and quantity |
| Payment collector | payments[].collected_by | BAP |
| Payment type | payments[].type | PRE-ORDER |
| Payment status | payments[].status | NOT-PAID at this stage |
| Buyer finder fee, settlement terms | payment tags | BUYER_FINDER_FEES, SETTLEMENT_TERMS |

Network interaction:

- **/init**: The consumer app sends the billing and payment details.
- **/on_init**: The operator returns the draft order with the payment id, final quote and cancellation terms.

### 5. Payment and Booking Confirmation

The passenger pays in the consumer app. The consumer app confirms the booking with the payment marked as paid, and the operator issues the ticket.

| Field | Key | Type / Values |
|---|---|---|
| Payment id | payments[].id | From the init reply |
| Payment status | payments[].status | PAID |
| Amount paid | payments[].params (currency, amount) | Currency and amount |

Network interaction:

- **/confirm**: The consumer app confirms the booking with the payment details.
- **/on_confirm**: The operator returns the order id, the trip and ticket details, the ticket number, validity (for example 2 days) and a QR code with its token and expiry. The QR starts as UNCLAIMED.

### 6. Travel, Validation and Status

The passenger shows the QR at the gate. The operator updates the order state, and the consumer app can ask for it at any time.

| State | Meaning |
|---|---|
| ACTIVE | Booking confirmed; ticket QR not yet used |
| COMPLETED | Ticket used; QR claimed |
| SOFT_UPDATE | Destination change quoted, not yet confirmed (optional) |
| UPDATED | Destination change or partial cancellation confirmed |
| SOFT_CANCEL | Cancellation quoted, not yet confirmed |
| CANCELLATION_INITIATED | Cancellation requested; the operator decides later |
| CANCELLED | Ticket cancelled |

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 40, "rankSpacing": 50, "padding": 14}}}%%
flowchart LR
    A("<b>1. ACTIVE</b><br/>Ticket issued, QR unclaimed")
    B("<b>COMPLETED</b><br/>QR used at gate")
    U("<b>UPDATED</b><br/>New end station confirmed")
    S("<b>SOFT_CANCEL</b><br/>Charges and refund shown")
    I("<b>CANCELLATION_INITIATED</b><br/>Operator decides later")
    X("<b>CANCELLED</b><br/>Ticket cancelled, refund")
    A --> B
    A -. "destination change" .-> U
    U --> B
    A -. "cancel quoted" .-> S
    S -. "cancel confirmed" .-> X
    A -. "delayed cancel" .-> I
    I -. "accepted" .-> X
    I -. "rejected" .-> B
    classDef main fill:#ffffff,stroke:#64748b,stroke-width:2px,color:#1e293b
    classDef done fill:#e6f4ec,stroke:#2f855a,stroke-width:2px,color:#1e293b
    classDef soft fill:#f1f5f9,stroke:#64748b,stroke-width:2px,stroke-dasharray:4 3,color:#1e293b
    classDef cancel fill:#fbeaea,stroke:#c0504d,stroke-width:2px,color:#1e293b
    class A main
    class B done
    class U,S,I soft
    class X cancel
    linkStyle 0,2 stroke:#64748b,stroke-width:2px
    linkStyle 3,4,5,6 stroke:#c0504d,stroke-width:1.5px
    linkStyle 1,7 stroke:#64748b,stroke-width:1.5px
```

The solid arrows are the normal journey. Dotted arrows are the exceptions: destination change and the cancellation paths.

Network interaction:

- **/status** and **/on_status**: The consumer app asks for the latest order state; the operator returns it, for example COMPLETED with the QR claimed.

---

## Additional Scenarios

### Booking Without Station Search and Select

Every order flow also runs in a shorter form. After the fare search the consumer app goes straight to /init and the operator replies with /on_init. The ticket (default one ticket) is sent in /init, and the rest of the booking is the same.

### Change of Destination (End Stop Update)

After booking, the passenger can change the end station. The consumer app can first ask for a quote, then confirm, then pay any fare difference.

```
[Quote Change (optional)] ───► [Confirm Change] ───► [Pay Difference / Refund] ───► [Ticket Updated]
```

- **/update** (SOFT_UPDATE, optional): The consumer app asks what the change would cost. **/on_update** returns the quote with status SOFT_UPDATE.
- **/update** (CONFIRM_UPDATE): The consumer app confirms the new end stop. **/on_update** returns status UPDATED.
- **/update** (payments): The consumer app sends the payment for the difference (a negative amount in the example is a refund). **/on_update** returns UPDATED.

### Passenger Cancellation

```
[Cancel Request] ───► [Soft Cancel: Review Charges] ───► [Confirm Cancel] ───► [Ticket Cancelled]
```

- **/cancel** (SOFT_CANCEL): The consumer app asks what cancelling would cost. **/on_cancel** returns the charges and refund with status SOFT_CANCEL.
- **/cancel** (CONFIRM_CANCEL): The passenger accepts. **/on_cancel** returns the cancelled order with status CANCELLED.

### Partial Cancellation

The passenger cancels some of the tickets of an order. The consumer app uses /update with a soft request and then a confirm request, and the operator returns the new quote and status UPDATED. The contract names these as soft and confirm cancel requests while the 2.0.1 flows use SOFT_UPDATE and CONFIRM_UPDATE [verify].

### Technical Cancellation

If the consumer app does not receive /on_confirm in time, it asks for the order state with /status. If the order is ACTIVE, the consumer app cancels it with CONFIRM_CANCEL and reason code 000, so that neither side keeps an orphan booking.

### Delayed Cancellation (Accepted or Rejected)

For a technical or passenger cancellation that the operator decides on later:

- The consumer app sends **/cancel** (CONFIRM_CANCEL) and the operator replies with **/on_cancel** and status CANCELLATION_INITIATED.
- **Accepted**: the operator later sends an unsolicited **/on_update** with status CANCELLED.
- **Rejected**: the operator later sends an unsolicited **/on_status** with status COMPLETED and the QR claimed.

### Offline Cancellation

The passenger cancels offline (for example at the station). The operator sends an unsolicited **/on_cancel** with status CANCELLATION_INITIATED and the refund is settled.

### GPS-Based Search

The contract also describes a search from a location (GPS coordinates) instead of station codes. The 2.0.1 flows use station codes [verify].

---

## Issue and Grievance Management

A passenger can raise a complaint about the ticket, the journey or the payment through the consumer app. The app passes it to the operator using the network's Issue and Grievance Management process (IGM 2.0.0, with IGM 1.0.0 also supported):

- **Register**: The passenger raises the issue in the consumer app [/issue].
- **Process**: The operator acknowledges and investigates it, and may ask for more information [/on_issue].
- **Resolve**: The operator proposes a resolution, such as a refund [/on_issue in 2.0.0, /on_issue_status in 1.0.0].
- **Close or escalate**: The passenger accepts and the issue is closed [/issue], or rejects it and escalates it to a higher level.

---

## Detailed Protocol Flows

The flows are grouped by purpose. `search` goes through the Gateway; all other calls go directly between the consumer app (BAP) and the metro operator (BPP). Each flow also exists in a shorter form that skips `select`.

### 1. Station Search and Booking

- **Catalog search:** `/search` by city and `METRO`; `/on_search` returns the `ROUTE` with stops and station codes, and categories `TICKET` and `PASS`.
- **Fare search and order:**
  - `/search`, `/on_search`: `START` and `END` stops, then items `SJT` and `RJT`.
  - `/select`, `/on_select`: fare quote with a `TRIP` and a `TICKET` fulfillment.
  - `/init`, `/on_init`: billing and payment (`collected_by: BAP`, `PRE-ORDER`, `NOT-PAID`).
  - `/confirm`, `/on_confirm`: payment `PAID`; ticket number and QR `authorization` (`UNCLAIMED`).
  - `/status`, `/on_status`: order `COMPLETED`, QR `CLAIMED`.

### 2. Change of Destination

`/update` with `SOFT_UPDATE` (optional), `CONFIRM_UPDATE`, then `payments`. `/on_update` returns `SOFT_UPDATE`, then `UPDATED`.

### 3. Cancellation Flows

- **Passenger cancellation:** `/cancel` with `SOFT_CANCEL` (reason `006`), then `CONFIRM_CANCEL` (reason `000`); final status `CANCELLED`.
- **Technical cancellation:** `/status` returns `ACTIVE`, then `/cancel` with `CONFIRM_CANCEL`, reason `000`, cancelled by `CONSUMER`.
- **Partial cancellation:** `/update` soft then confirm; `/on_update` returns `SOFT_UPDATE` then `UPDATED` with the revised quote.
- **Delayed cancellation:** `/on_cancel` with `CANCELLATION_INITIATED` (reason `000` technical or `007` passenger), then unsolicited `/on_update` (`CANCELLED`) if accepted or unsolicited `/on_status` (`COMPLETED`) if rejected.
- **Offline cancellation:** unsolicited `/on_cancel` with `CANCELLATION_INITIATED`.

### 4. Issue and Grievance Management (IGM 2.0.0 and 1.0.0)

The order runs through `/status`, then the issue steps. Variants: standard resolution, rejection with escalation, and no action by the operator; IGM 1.0.0 closes through `/on_issue_status`. The steps are described in [Issue and Grievance Management](#issue-and-grievance-management).
