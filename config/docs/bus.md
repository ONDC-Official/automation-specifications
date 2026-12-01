# Intra-city Bus

---

## Overview

Intra-city bus covers ticket and pass sales for city bus services run by transit operators. Each operator manages its own routes, stops, buses, fares and cancellation policy.

ONDC lets consumer apps and bus operators connect through one open protocol, so neither side has to build separate integrations. A consumer app joins the network once and can sell tickets and passes from any participating operator. An operator joins once and becomes available to every participating consumer app. Operators can also use the same protocol for agent (conductor or point-of-sale) ticketing.

The bus operator stays responsible for the service itself: routes, stops, fares, ticket validity, boarding checks and support. ONDC standardizes how apps search for bus services, get a fare quote, buy a ticket or pass, confirm boarding, cancel and raise issues.

This page covers ONDC:TRV11 version 2.1.0 for intra-city bus with code based discovery by city, stop and route codes (vehicle category BUS, with variants AC and NON_AC). The products are the single journey ticket (SJT), special fare single journey ticket (SFSJT), pass (PASS) and agent ticketing (AGENT_TICKETING).

This page explains the use case from a business and product view. The technical flows and payloads are in the API Walkthrough tab.

---

## Participants

| Participant | What This Means |
|---|---|
| Consumer App (BAP) | The app the passenger (or the agent) uses. It lets the user search for bus services, choose tickets, pay, show the ticket QR, cancel and raise a complaint. In the BAP-collected payment model it also collects the fare. |
| Bus Operator (BPP) | The transit company that owns the service. It publishes routes, stops and fares, issues the ticket with its QR, confirms boarding and handles cancellations and refunds. |
| Gateway | The network service that passes the passenger's search to registered bus operators. After the search, the consumer app and the operator talk to each other directly. |

---

## The User Journey

The passenger searches for bus services, picks a ticket or pass, pays, receives a QR ticket and boards. The ticket is then marked as used.

```
[Search Services] ───► [Compare Fares] ───► [Select Tickets] ───► [Provide Billing & Payment Terms] ───► [Confirm & Pay] ───► [Ticket with QR] ───► [Board Bus] ───► [Ticket Claimed]
```

```mermaid
sequenceDiagram
    participant P as Passenger
    participant BAP as Consumer App (BAP)
    participant GW as Gateway
    participant BPP as Bus Operator (BPP)
    P->>BAP: Enter city or start and end stops
    BAP->>GW: /search (bus services request)
    GW->>BPP: /search (bus services request)
    BPP-->>BAP: /on_search (routes, stops, fare items)
    P->>BAP: Choose ticket and quantity
    BAP->>BPP: /select (chosen items)
    BPP-->>BAP: /on_select (fare quote)
    BAP->>BPP: /init (billing, payment, terms)
    BPP-->>BAP: /on_init (draft order, cancellation terms)
    P->>BAP: Pay for tickets
    BAP->>BPP: /confirm (payment done)
    BPP-->>BAP: /on_confirm (ticket with QR)
    BAP->>BPP: /update (billing or boarding details)
    BPP-->>BAP: /on_update (ticket claimed)
    BAP->>BPP: /status (latest order state)
    BPP-->>BAP: /on_status (order state)
```

The journey has these stages:

### 1. Bus Search

The passenger tells the consumer app where to travel, or the app asks for the operator's full catalogue.

| Field | Key | Type / Values |
|---|---|---|
| City | location.city.code | Text, e.g. std:011 (optional in search and on_search) |
| Vehicle category | fulfillment.vehicle.category | BUS |
| Start stop | stops[type=START].location.descriptor.code | Stop code (when searching by stop pair) |
| End stop | stops[type=END].location.descriptor.code | Stop code (when searching by stop pair) |
| Payment collector | payment.collected_by | BAP |
| Consumer app terms | tags (BAP_TERMS) | Buyer finder fee, static terms, delay interest |

Network interaction:

- **/search**: The consumer app sends the request to the Gateway, which passes it to registered bus operators.
- **/on_search**: Each operator replies with its catalogue. The reply can be one complete catalogue, or several unsolicited /on_search pages when pagination is used (see Additional Scenarios).

### 2. Services and Fare Comparison

The consumer app shows the replies so the passenger can compare. No new passenger input is needed. The catalogue includes:

- Routes (ROUTE) with ordered stops (START, INTERMEDIATE_STOP, END), direction (UP, DOWN) and operating hours
- Stop-to-stop trips (TRIP) when the search used a stop pair
- Ticket and pass items: SJT, SFSJT, PASS, with price, validity and the minimum and maximum quantity
- Vehicle variant (AC, NON_AC)
- Fare policy for restricted fares, such as students and senior citizens, with the proof required
- How the ticket is checked (QR, QR with vehicle number, or user confirmation with QR)
- The operator's terms (BPP_TERMS) and a link to live vehicle data (GTFS real-time, in ADDITIONAL_APIS)

### 3. Ticket Selection and Fare Quote

The passenger picks tickets and gets a firm fare quote.

| Field | Key | Type / Values |
|---|---|---|
| Provider | provider.id | Text |
| Ticket or pass | items[].id | Text, from the search reply |
| Number of tickets | items[].quantity.selected.count | Number, within the operator's minimum and maximum |
| Trip stops | fulfillments[].stops | START and END stop codes (stop-based tickets) |

Network interaction:

- **/select**: The consumer app sends the chosen tickets and quantity.
- **/on_select**: The operator returns the quote with its breakup (base fare, offer, toll, tax, other charges), the trip and ticket details and the validity.

### 4. Billing and Payment Terms

The passenger gives billing details and the app sends the payment terms. In 2.1.0 the fare is collected by the consumer app (BAP) before the order is confirmed.

| Field | Key | Type / Values |
|---|---|---|
| Billing name | billing.name | Text |
| Payment collector | payments[].collected_by | BAP |
| Payment type | payments[].type | PRE_ORDER |
| Payment status | payments[].status | NOT_PAID |
| Consumer app terms | order.tags (BAP_TERMS) | Fee, settlement and legal terms |

Network interaction:

- **/init**: The consumer app sends the billing, items, payment and its terms.
- **/on_init**: The operator returns the draft order with the quote, cancellation terms (for example, cancel within 60 minutes at 0 percent fee) and its own terms (BPP_TERMS), including settlement details.

### 5. Confirmation and Ticket Issue

The passenger pays and the consumer app confirms the order.

| Field | Key | Type / Values |
|---|---|---|
| Payment status | payments[].status | PAID |
| Payment reference | payments[].params | Transaction id, currency, amount |
| Terms | order.tags (BAP_TERMS, BPP_TERMS) | Same terms as in /init |

Network interaction:

- **/confirm**: The consumer app confirms the order with the payment done.
- **/on_confirm**: The operator confirms the order (ACTIVE) and returns the trip and ticket with its QR (valid until a time, status UNCLAIMED) and the ticket number.

### 6. Boarding and Ticket Status

The ticket is checked when the passenger boards. How it is checked depends on the confirmation model (see Additional Scenarios). The default is a QR scan by the operator.

| State | Meaning |
|---|---|
| ACTIVE | Order confirmed and the ticket is issued |
| UNCLAIMED | Ticket QR is valid and has not been used yet |
| CLAIMED | Ticket has been used for boarding |
| COMPLETED | Order completed |
| SOFT_CANCEL | Cancellation quoted, not yet confirmed |
| CANCELLED | Order cancelled and refund calculated |

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 40, "rankSpacing": 50, "padding": 14}}}%%
flowchart LR
    A("<b>1. ACTIVE (UNCLAIMED)</b><br/>Ticket issued with QR")
    B("<b>2. CLAIMED</b><br/>Ticket used for boarding")
    C("<b>COMPLETED</b><br/>Order completed")
    S("<b>SOFT_CANCEL</b><br/>Cancellation charges shown")
    X("<b>CANCELLED</b><br/>Order cancelled, refund")
    A --> B
    B --> C
    A -. "cancel quoted" .-> S
    S -. "passenger confirms" .-> X
    S -. "passenger declines" .-> A
    classDef main fill:#ffffff,stroke:#64748b,stroke-width:2px,color:#1e293b
    classDef done fill:#e6f4ec,stroke:#2f855a,stroke-width:2px,color:#1e293b
    classDef soft fill:#f1f5f9,stroke:#64748b,stroke-width:2px,stroke-dasharray:4 3,color:#1e293b
    classDef cancel fill:#fbeaea,stroke:#c0504d,stroke-width:2px,color:#1e293b
    class A,B main
    class C done
    class S soft
    class X cancel
    linkStyle 0,1 stroke:#64748b,stroke-width:2px
    linkStyle 2,3 stroke:#c0504d,stroke-width:1.5px
    linkStyle 4 stroke:#64748b,stroke-width:1.5px
```

The solid arrows are the normal path. Dotted arrows are the cancellation path. Other order and ticket states such as EXPIRED, CHECKED_IN, CHECKED_OUT, CANCEL_INITIATED and UPDATED are listed in the contract enums [verify whether bus uses them].

Network interaction:

- **/update** and **/on_update**: Either side can update the order, for example billing, boarding details (vehicle number or user confirmation) or the quote. The operator can also send an unsolicited /on_update.
- **/status** and **/on_status**: The consumer app can ask for the latest order state at any time. The operator can also push it.

### 7. Order Completion

Once the ticket is used or the trip is done, the operator marks the order as completed through /on_update or /on_status.

---

## Additional Scenarios

### Paginated Search

An operator with a large catalogue can answer one /search with several unsolicited /on_search calls. Each call carries a pagination tag with the pagination id, the maximum number of pages and the current page number. The consumer app collects all pages for the same transaction. The paginated catalogue returns routes, stops, passes and tickets; a stop-pair search then returns the trip and fare items.

### Master Search (Full Catalogue)

The operator returns its full catalogue in one /on_search, with no pagination, covering routes, stops, passes and tickets for the operator.

### Stop-to-stop Ticket

When the search carries a start and end stop, the operator returns TRIP fulfillments with the stops on the way, the route and its operating times, and ticket items with the maximum quantity per order and the fare policy. The quote shows base fare, tax (CGST, SGST) and other charges such as surcharge.

### Unlimited Pass

The passenger buys a pass for a fixed period (for example 7 days) instead of single tickets. No search is needed: the flow starts at /select with a PASS fulfillment and a government or identity credential (for example PAN). The operator returns the pass with its validity period and a QR.

```
[Select Pass] ───► [Quote] ───► [Init & Terms] ───► [Confirm & Pay] ───► [Pass with QR]
```

### Boarding Confirmation Models

The ticket authorization decides how boarding is confirmed. All models end with the ticket claimed.

- **Seller side confirmation**: the operator confirms boarding and sends an unsolicited /on_update, with the vehicle number and the order COMPLETED.
- **User based confirmation**: authorization is USER_CONFIRMATION_AND_QR. The ticket starts UNCLAIMED (fulfillment INACTIVE). The consumer app sends /update with CLAIMED, and the operator replies with /on_update (ACTIVE, CLAIMED).
- **Vehicle based confirmation, with update**: authorization is QR_AND_VEHICLE_NUMBER. The consumer app sends /update with the vehicle registration; the operator replies with /on_update (ACTIVE, CLAIMED).
- **Vehicle based confirmation, without update**: the vehicle registration is already in /confirm, so the ticket is confirmed in /on_confirm alone.

### Agent (Point-of-Sale) Ticketing

A bus agent, such as a conductor, uses the consumer app to sell tickets on a route. The agent is identified by the agent id. Four steps make up the model:

- **Agent activation (route selection by agent)**: the agent sends the agent id in /select, the operator returns the routes and vehicles, and the agent picks a route and vehicle registration in /init and /confirm.
- **Agent login (route allotment by operator)**: the agent sends only the agent id in /init, and the operator allots the route and vehicle in /on_init and /on_confirm.
- **Agent ticket sale (child order)**: each sale is a separate order that points to the agent's base order through the reference order ids. It carries the tickets sold (for example SJT, quantity 2), the quote and the payment.
- **Base order update**: the agent updates the base order (/update, target order quote) with the child order ids and the total. The operator replies with /on_update and marks the base order COMPLETED.

### Cancellation by Passenger

```
[Cancel Request] ───► [Soft Cancel: Review Charges] ───► [Confirm Cancel] ───► [Order Cancelled]
```

- **/cancel** (SOFT_CANCEL): The consumer app asks what cancelling would cost.
- **/on_cancel**: The operator returns the cancellation terms, the cancellation charges and the refund (order SOFT_CANCEL).
- **/cancel** (CONFIRM_CANCEL): The passenger accepts and the consumer app confirms.
- **/on_cancel**: The operator cancels the order (CANCELLED, cancelled by CONSUMER) and returns the refund.

### Technical Cancellation

If the operator's /on_confirm arrives after the consumer app's wait time (TTL) has expired, the consumer app asks for the order with /status. When the order is ACTIVE at the operator, the consumer app cancels it (soft then confirm, with cancellation reason 000) so neither side keeps an orphan order.

---

## Issue and Grievance Management

A passenger can raise a complaint about a ticket, a trip or a payment through the consumer app. The app passes it to the operator using the network's Issue and Grievance Management (IGM 1.0.0) process:

- **Register**: The passenger raises the issue in the consumer app [/issue].
- **Process**: The operator acknowledges and investigates it [/on_issue].
- **Resolve**: The operator shares the outcome, such as a refund [/on_issue_status].
- **Close or escalate**: The passenger checks the status [/issue_status], then accepts the resolution and the issue is closed, or rejects it and escalates it as a grievance.

---

## Detailed Protocol Flows

The flows are grouped by purpose. `search` goes through the Gateway; all other calls go directly between the consumer app (BAP) and the bus operator (BPP).

### 1. Search and Discovery

- **Paginated search:** `/search` (`BUS`, `BAP_TERMS`) returns several unsolicited `/on_search` calls with a `PAGINATION` tag (`PAGINATION_ID`, `MAX_PAGE_NUMBER`, `CURRENT_PAGE_NUMBER`). Each page carries `ROUTE`, `PASS`, `STOPS`, `TICKET` fulfillments and items `SJT`, `SFSJT`, `PASS`, `AGENT_TICKETING`.
- **Master search:** one `/on_search` with the full catalogue and no pagination.
- **Stop-pair search:** `/search` with `START` and `END` stops returns `TRIP` fulfillments, items `SJT`, `SFSJT`, `PASS` and the `FARE_POLICY` tag.

### 2. Ticket Purchase (Code Based)

- `/select`, `/on_select`: items with `quantity.selected.count`; the quote (`BASE_FARE`, `OFFER`, `TOLL`, `TAX`, `OTHER_CHARGES`) and `TRIP`, `TICKET` fulfillments.
- `/init`, `/on_init`: `payments[]` (`collected_by: BAP`, `NOT_PAID`, `PRE_ORDER`), `BAP_TERMS`, then `cancellation_terms` and `BPP_TERMS`.
- `/confirm`, `/on_confirm`: payment `PAID`; order `ACTIVE`; ticket `authorization` (`QR`, `UNCLAIMED`) and `TICKET_INFO`.
- `/update`, `/on_update`: `update_target` `order.billing`; the ticket becomes `CLAIMED`.
- **With IGM:** the same purchase journey followed by an `/issue` cycle (see Issue and Grievance Management).

### 3. Unlimited Pass

`/select` to `/on_confirm` (no search) with a `PASS` fulfillment, a `PAN` credential and an item with `time.duration` and `time.range`. The `PASS` stop carries the QR `authorization` (`UNCLAIMED`).

### 4. Boarding Confirmation Variants

- **Seller side:** unsolicited `/on_update` with `COMPLETED` and `vehicle.registration`.
- **User based:** `USER_CONFIRMATION_AND_QR`; `/update` (`update_target: order.fulfillments`) with `CLAIMED`.
- **Vehicle based, with update:** `QR_AND_VEHICLE_NUMBER`; `/update` with `vehicle.registration`.
- **Vehicle based, without update:** `vehicle.registration` already in `/confirm`.

### 5. Agent Flows

- **Route selection by agent:** `/select` with `agent.person.id`; `ROUTE` and `AGENT_TICKETING` fulfillments; `/init`, `/confirm` with the chosen route and registration; order `ACTIVE`.
- **Route allotment by operator:** `/init` with the agent id only; route and vehicle returned in `/on_init`.
- **Agent ticket sale:** `/confirm`, `/on_confirm` for a child order with `order.ref_order_ids` pointing to the base order.
- **Base order update:** `/update` (`update_target: order.quote`) with the `REF_ORDER_IDS` tag; `/on_update` returns `COMPLETED`.

### 6. Cancellation Flows

- **Cancellation by passenger:** `/cancel` with `SOFT_CANCEL` returns `/on_cancel` (`SOFT_CANCEL`) with `REFUND` and `CANCELLATION_CHARGES` in the quote. `/cancel` with `CONFIRM_CANCEL` returns `/on_cancel` with status `CANCELLED` (reason id `7`).
- **Technical cancellation:** late `/on_confirm`, then `/status`, `/on_status` (`ACTIVE`), then soft and confirm cancel with reason `000`.

### 7. Issue and Grievance Management (IGM 1.0.0)

The issue is opened, processed, resolved and closed. The steps are described in [Issue and Grievance Management](#issue-and-grievance-management).
