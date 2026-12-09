# Intra-city Bus

---

## Overview

Intra-city bus covers ticket and pass sales for city bus services run by transit operators such as state transport corporations and city bus companies. Each operator manages its own routes, stops, schedules, fares, concessions and cancellation policy.

ONDC lets consumer apps and bus operators connect through one open protocol, so neither side has to build separate integrations. A consumer app joins the network once and can sell tickets and passes from any participating operator. An operator joins once and becomes available to every participating consumer app.

The operator stays responsible for the service itself: publishing routes and stops, setting fares, issuing the ticket or pass with its QR or vehicle-number authorization, validating the passenger on board, and handling refunds and support. ONDC standardizes how apps search, get a fare quote, buy, check status and cancel, and how they raise issues.

This page covers ONDC:TRV11 version 2.0.1 for intra-city bus tickets and passes (vehicle category BUS, with variants AC and NON_AC). The items are the single journey ticket (SJT), the special fare single journey ticket (SFSJT) and the pass (PASS).

This page explains the use case from a business and product view. The technical flows and payloads are in the API Walkthrough tab.

---

## Participants

| Participant | What This Means |
|---|---|
| Consumer App (BAP) | The app the passenger uses. It lets the passenger search routes and stops, compare fares, buy tickets or passes, show the ticket, cancel and raise a complaint. In 2.0.1 it collects the payment. |
| Bus Operator (BPP) | The transit operator. It publishes routes, stops and fares, confirms the order, issues the ticket or pass with its authorization (QR or vehicle number) and handles cancellations and support. |
| Gateway | The network service that passes the passenger's search to all registered bus operators. After the search, the consumer app and the operator talk to each other directly. |

---

## The User Journey

The passenger searches for a bus between a start and an end stop (or browses routes and passes), picks a ticket or pass, pays through the consumer app and receives a QR ticket to use on board.

```
[Search Routes] ───► [Compare Fares] ───► [Select Ticket or Pass] ───► [Provide Details and Payment Terms] ───► [Pay and Confirm] ───► [Ticket Issued] ───► [Ticket Used]
```

```mermaid
sequenceDiagram
    participant P as Passenger
    participant BAP as Consumer App (BAP)
    participant GW as Gateway
    participant BPP as Bus Operator (BPP)
    P->>BAP: Enter start and end stop
    BAP->>GW: /search (route request)
    GW->>BPP: /search (route request)
    BPP-->>BAP: /on_search (routes, tickets, fares)
    P->>BAP: Choose ticket or pass
    BAP->>BPP: /select (item and count)
    BPP-->>BAP: /on_select (fare quote)
    BAP->>BPP: /init (payment terms)
    BPP-->>BAP: /on_init (cancellation terms)
    P->>BAP: Pay and confirm
    BAP->>BPP: /confirm (payment done)
    BPP-->>BAP: /on_confirm (ticket, QR)
    BAP->>BPP: /status (check order)
    BPP-->>BAP: /on_status (active or completed)
    BPP-->>BAP: /on_update (ticket used)
```

The journey has these stages:

### 1. Route Search

The passenger tells the consumer app where to travel. Some operators also offer a catalog search with no stops, which returns all routes, stops and passes (see Catalog Search and Pagination under Additional Scenarios).

| Field | Key | Type / Values |
|---|---|---|
| City | city.code | Text, e.g. std:011 |
| Start stop | stops[type=START].location.descriptor.code | Stop code |
| End stop | stops[type=END].location.descriptor.code | Stop code |
| Vehicle category | fulfillment.vehicle.category | BUS |
| Payment collector | payment.collected_by | BAP |
| Buyer finder fee | payment tags (BUYER_FINDER_FEES) | BUYER_FINDER_FEES_PERCENTAGE |
| Settlement terms | payment tags (SETTLEMENT_TERMS) | DELAY_INTEREST, STATIC_TERMS [verify] |

Network interaction:

- **/search**: The consumer app sends the request to the Gateway, which passes it to registered operators.
- **/on_search**: Each operator replies with its provider, tickets and passes, routes and stops, prices and payment terms.

### 2. Ticket Options and Fare Comparison

The consumer app shows the replies so the passenger can compare. No new passenger input is needed. Options include:

- Items: single journey ticket (SJT), special fare single journey ticket (SFSJT) and pass (PASS), with price, validity and the minimum and maximum ticket count
- Trip fulfillment with route (ROUTE_ID, ROUTE_DIRECTION), stops and vehicle variant (AC, NON_AC)
- Fare policy for concessions: restricted persons (STUDENT, SENIOR_CITIZEN) and the proof needed (STUDENT_ID, GOVERMENT_ID)
- Provider schedule information (GTFS)

### 3. Ticket Selection and Fare Quote

The passenger picks a ticket or pass and the number of tickets, and gets a firm fare quote.

| Field | Key | Type / Values |
|---|---|---|
| Provider | provider.id | Text |
| Item | items[].id | Text, from the search reply |
| Ticket count | items[].quantity.selected.count | Number |
| Fulfillment | fulfillments[].id | Text, from the search reply |
| Pass type and credential | fulfillments[type=PASS].customer.person.creds[].type | PAN, AADHAR, DL, VOTER_ID (for pass purchase) |

Network interaction:

- **/select**: The consumer app sends the chosen item and count.
- **/on_select**: The operator returns the fare quote (BASE_FARE, OFFER, TOLL), the trip and ticket details and the ticket authorization type (QR).

### 4. Payment Terms and Cancellation Terms

The consumer app shares the payment terms. In 2.0.1 the consumer app collects the payment (BAP), so the order is sent as not yet paid.

| Field | Key | Type / Values |
|---|---|---|
| Payment collector | payments[].collected_by | BAP |
| Payment type | payments[].type | PRE-ORDER |
| Payment status | payments[].status | NOT-PAID |
| Buyer terms | order tags (BAP_TERMS) | BUYER_FINDER_FEES_PERCENTAGE, SETTLEMENT_AMOUNT, SETTLEMENT_TYPE, DELAY_INTEREST, STATIC_TERMS, MANDATORY_ARBITRATION, COURT_JURISDICTION, SETTLEMENT_BASIS (in pass flow) |

Network interaction:

- **/init**: The consumer app sends the payment terms and the selected items.
- **/on_init**: The operator returns the draft order with the cancellation terms (for example, free cancellation up to a set time), payment bank details and the final quote.

### 5. Confirmation and Ticket Issue

The passenger pays in the consumer app and the app confirms the order.

| Field | Key | Type / Values |
|---|---|---|
| Payment status | payments[].status | PAID |
| Amount | payments[].params.amount | Number |
| Currency | payments[].params.currency | INR |

Network interaction:

- **/confirm**: The consumer app confirms the order with the payment details.
- **/on_confirm**: The operator confirms the order (ACTIVE) and issues the ticket: a TICKET fulfillment with the QR authorization (UNCLAIMED), the ticket number (TICKET_INFO) and the cancellation terms. Some operators confirm by vehicle number instead (see Confirmation Variants).

### 6. Order Status and Ticket Use

The operator keeps the consumer app updated. No new passenger input is needed.

| State | Meaning |
|---|---|
| ACTIVE | Order confirmed, ticket or pass issued and not yet used |
| COMPLETED | Ticket used or journey completed; authorization is CLAIMED |
| SOFT_CANCEL | Cancellation requested; charges shown, not yet final |
| CANCELLED | Order cancelled |

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 40, "rankSpacing": 50, "padding": 14}}}%%
flowchart LR
    A("<b>1. ACTIVE</b><br/>Ticket issued, QR unclaimed")
    B("<b>COMPLETED</b><br/>Ticket used, QR claimed")
    S("<b>SOFT_CANCEL</b><br/>Charges and refund shown")
    X("<b>CANCELLED</b><br/>Order cancelled")
    A --> B
    A -. "passenger asks to cancel" .-> S
    S -. "passenger confirms" .-> X
    A -. "technical or operator cancellation" .-> X
    classDef main fill:#ffffff,stroke:#64748b,stroke-width:2px,color:#1e293b
    classDef done fill:#e6f4ec,stroke:#2f855a,stroke-width:2px,color:#1e293b
    classDef soft fill:#f1f5f9,stroke:#64748b,stroke-width:2px,stroke-dasharray:4 3,color:#1e293b
    classDef cancel fill:#fbeaea,stroke:#c0504d,stroke-width:2px,color:#1e293b
    class A main
    class B done
    class S soft
    class X cancel
    linkStyle 0 stroke:#64748b,stroke-width:2px
    linkStyle 1,2,3 stroke:#c0504d,stroke-width:1.5px
```

The solid arrow is the normal ticket journey. Dotted arrows are the cancellation paths.

Network interaction:

- **/status** and **/on_status**: The consumer app asks for the latest order status and the operator replies (ACTIVE or COMPLETED).
- **/on_status** (unsolicited): The operator pushes the status when the ticket is used.
- **/on_update** (unsolicited): The operator pushes the final order state and vehicle registration when the ticket is validated on board.

---

## Additional Scenarios

### Catalog Search and Pagination

A catalog search carries no stops. The operator returns all routes (ROUTE), stops (STOPS) and passes (PASS) with stop types START, INTERMEDIATE_STOP and END. With pagination, the first /on_search carries the PAGINATION tag (PAGINATION_ID, MAX_PAGE_NUMBER) and the operator then pushes the remaining pages as unsolicited /on_search calls with CURRENT_PAGE_NUMBER. In several flows the catalog search is followed by a stop-based search before the purchase.

### Monthly Pass

The passenger buys a pass (PASS, validity P1M) instead of a single journey ticket. The search names only the start stop. The passenger must give an identity credential (PAN, AADHAR, DL or VOTER_ID) in /select. The quote carries ADDITIONAL_APIS (GTFS_RT) and the order carries BAP_TERMS and BPP_TERMS. The rest of the flow follows the standard journey. A Daily Pass (P1D) can appear in catalog results.

### Confirmation Variants

The way the ticket is validated on board can differ by operator:

- **Operator-side confirmation**: /on_confirm returns QR (UNCLAIMED). The operator later pushes an unsolicited /on_update with order COMPLETED and QR CLAIMED.
- **User-based confirmation**: /on_confirm returns fulfillment state INACTIVE with VEHICLE_NUMBER authorization. The consumer app sends /update (update_target order.fulfillments) and /on_update returns ACTIVE with a QR.
- **Vehicle-based confirmation with update**: /on_confirm returns INACTIVE with QR. The consumer app sends /update with the vehicle registration and /on_update returns ACTIVE with CLAIMED and the ticket number.
- **Vehicle-based confirmation without update**: /on_confirm returns ACTIVE with VEHICLE_NUMBER authorization and the vehicle registration already present. No update call follows.

### Passenger Cancellation

```
[Cancel Request] ───► [Soft Cancel: Review Charges] ───► [Confirm Cancel] ───► [Order Cancelled]
```

- **/cancel** (SOFT_CANCEL): The consumer app asks what cancelling would cost.
- **/on_cancel**: The operator returns SOFT_CANCEL with the quote, refund and cancellation charges.
- **/cancel** (CONFIRM_CANCEL): The passenger accepts and the consumer app confirms.
- **/on_cancel**: The operator returns the order as CANCELLED with the cancelled-by value CONSUMER.

### Technical Cancellation

Either side can cancel for a technical reason, using cancellation reason 000. The consumer app can first check the order with /status. The operator returns CANCELLED with a zero-value quote.

### Operator Cancellation

The operator cancels a confirmed order through an unsolicited /on_cancel with cancelled-by MERCHANT and reason 007. The quote shows the refund. The consumer app can then offer the passenger a new search.

### Fare Concessions

Items can carry a fare policy for restricted persons (STUDENT, SENIOR_CITIZEN). The consumer app must show the proof the operator requires (STUDENT_ID, GOVERMENT_ID).

---

## Issue and Grievance Management

A passenger can raise a complaint about the ticket, the service or the payment through the consumer app. The app passes it to the operator using the network's Issue and Grievance Management process. Version 1.0.0 and 2.0.0 of the process are both supported:

- **Register**: The passenger raises the issue in the consumer app [/issue].
- **Process**: The operator acknowledges and investigates it [/on_issue]. It can ask for more information, which the passenger supplies [/issue].
- **Resolve**: The operator proposes or shares the outcome, such as a refund, replacement or no action [/on_issue, /on_issue_status].
- **Close or escalate**: The passenger accepts the resolution and the issue is closed [/issue], or rejects it and escalates it as a grievance, which goes through processing and resolution again.

---

## Detailed Protocol Flows

The flows are grouped by purpose. `search` goes through the Gateway; all other calls go directly between the consumer app (BAP) and the operator (BPP).

### 1. Single Journey Ticket Purchase

- **Common steps:**
  - `/search`, `/on_search`: START and END stops, vehicle `BUS`, payment `collected_by: BAP`, then the catalog (items `SJT`, `SFSJT`, `TRIP` fulfillments, `ROUTE_INFO`).
  - `/select`, `/on_select`: item, count and quote with `TRIP` and `TICKET` fulfillments.
  - `/init`, `/on_init`: payment `NOT-PAID`, `PRE-ORDER`; cancellation terms.
  - `/confirm`, `/on_confirm`: payment `PAID`; order `ACTIVE` with QR authorization.
  - `/status`, `/on_status` and unsolicited `/on_status`: order `COMPLETED`, QR `CLAIMED`.

### 2. Catalog Search and Pagination

- **Master search:** `/search` with no stops; one `/on_search` returns all routes, stops and passes.
- **Pagination:** the first `/on_search` carries `PAGINATION_ID` and `MAX_PAGE_NUMBER`; later pages arrive as unsolicited `/on_search` calls with `CURRENT_PAGE_NUMBER`.
- **Two-step search:** several purchase and cancellation flows start with the catalog search and then a stop-based search.

### 3. Pass Purchase

Same steps as the standard purchase, with item `PASS` (`P1M`), a `PASS` fulfillment and a credential type (`PAN`, `AADHAR`, `DL`, `VOTER_ID`) in `/select`. `/init` and `/confirm` carry `BAP_TERMS`, `BPP_TERMS` and `ADDITIONAL_APIS`.

### 4. Confirmation Variants

Four ways to confirm and validate: operator-side (unsolicited `/on_update`), user-based (`/update` with QR claim), vehicle-based with update, and vehicle-based without update. See Additional Scenarios for the differences.

### 5. Cancellation Flows

- **Passenger:** `/cancel` `SOFT_CANCEL` then `CONFIRM_CANCEL` with reason `005`; `/on_cancel` returns `SOFT_CANCEL` then `CANCELLED`.
- **Technical:** `/cancel` with reason `000`; `/on_cancel` returns `CANCELLED`.
- **Operator:** unsolicited `/on_cancel` with `cancelled_by: MERCHANT`, reason `007`.

### 6. Issue and Grievance Management (IGM 1.0.0 and 2.0.0)

The issue is opened, processed, resolved and closed. Variants cover standard resolution, rejection with escalation to a grievance, and resolution with no action. The steps are described in [Issue and Grievance Management](#issue-and-grievance-management).
