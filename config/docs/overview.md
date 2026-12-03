# DigiDukaan (ONDC:RETeB2B 1.2.5)

## Overview

Digitizing small retailers (Kiranas and offline sellers) is essential to help them increase revenue and compete sustainably with larger e-commerce platforms. However, B2C digitization faces challenges such as low digital literacy, catalog and inventory management, order fulfillment, and customer trust.

DigiDukaan (`ONDC:RETeB2B`) adopts a B2B-first approach through an ONDC-compliant Buyer Application, enabling retailers to procure products digitally from distributors mapped to brands as Seller Applications. This addresses stock-outs and manual ordering through WhatsApp or phone while familiarizing retailers with digital catalogs and order tracking.

Once established, the platform can gradually extend to B2C commerce on ONDC, enabling deeper digital adoption and participation of small retailers as seller nodes.

### What Makes eB2B Different from B2C Retail

| Aspect | B2C retail | eB2B (RETeB2B) |
|---|---|---|
| Who buys | An end consumer | A registered business: a kirana or offline store buying stock for resale |
| Who sells | A store selling to consumers | A brand's distributor, mapped to the retailers it serves |
| Catalog | The same for everyone | Can be retailer-specific: mapped distributors, negotiated schemes, credit terms |
| Pricing | List price with occasional offers | Trade schemes (`discount`, `buyXgetY`, `freebie`, `slab`) and scheme progress |
| Payment | Mostly prepaid | Prepaid, cash on delivery, and credit (`credit_limit`, `valid_till`) |
| Tax details | Optional | Retailer GSTIN and tax details are carried in the order |
| Catalog updates | Full catalog refresh | Incremental push and pull (`catalog_inc`) so distributors only send what changed |

---

## Who Is Involved

| Participant | Role in RETeB2B |
|---|---|
| **Buyer App (BAP)** | Retailer-facing app. The retailer (kirana or offline store) discovers distributors, builds a purchase order, pays (prepaid or cash on delivery), tracks delivery, and raises cancellations, returns and complaints. |
| **Seller App (BPP)** | Represents brands and the distributors mapped to them. It publishes the catalog with schemes and offers, maps retailers to distributors, shares retailer-specific terms such as credit limits, confirms and fulfils orders, and handles part-cancellation, RTO, returns and refunds. |
| **Logistics Provider** | Picks up from the distributor and delivers to the retailer. Arranged by the seller app (fulfillment type `Delivery`). |
| **Gateway** | Forwards a buyer app's broadcast `/search` to every seller app serving that city for `ONDC:RETeB2B`. Seller-targeted (P2P) searches go directly to the seller app. |

### How the Two Apps Talk

Every call is **asynchronous**. The sender gets only an acknowledgement on the same HTTP call. The real answer comes later as a separate call in the other direction, named `on_<action>`.

- An **ACK** only means the message passed schema and signature checks. It is not a business "yes".
- A **business failure**, such as an out-of-stock item, comes back inside the callback as an `error` object (for example `DOMAIN-ERROR` `40002` in the Out of Stock flow).
- Some callbacks are **unsolicited**: the seller app sends `/on_status`, `/on_update`, `/on_cancel`, `/on_search` or `/on_issue_status` on its own when something changes, without a matching request.
- Every message of one order shares the same `context.transaction_id`; each request/callback pair shares a `context.message_id`.

---

## The APIs

Each API below is a pair: the buyer app sends the request, the seller app answers with the `on_` callback. The **Sent by** column says who starts it.

| API | Sent by | What it does in RETeB2B | Key fields |
|---|---|---|---|
| `/search` | Buyer app | Finds distributors and their catalog. Three shapes: a category-level **broadcast** through the Gateway; a **P2P** search targeted at one provider; and an **incremental** search (`catalog_inc`) that subscribes to, unsubscribes from, or pulls catalog changes. | `intent.category`, `intent.provider`, `intent.fulfillment`, `bap_features`, `catalog_inc`, `retailer_mapping` tags |
| `/on_search` | Seller app | Returns providers (distributors), locations, items, prices, stock, schemes (`offers`) and serviceability. Also says what the seller needs from the retailer (`retailer_info_required`, `retailer_mapping_required`) and, for a mapped retailer, credit and scheme progress. Can be sent unsolicited for incremental push. | `catalog.bpp/providers`, `offers`, `credit_limit`, `catalog_inc` |
| `/select` | Buyer app | Builds the cart: items and quantities from one provider, the delivery location, and any offers to apply. | `order.items`, `order.offers`, `order.fulfillments` |
| `/on_select` | Seller app | Re-checks stock and serviceability and returns the quote: item prices, applied offers, delivery charges and taxes, and the delivery time. Returns an `error` (`40002`) when items are out of stock. | `order.quote.breakup`, `@ondc/org/TAT`, `error` |
| `/init` | Buyer app | Adds billing and delivery details, the retailer's tax details, and the chosen payment type. | `order.billing`, `order.fulfillments[].end`, `order.payment.type` |
| `/on_init` | Seller app | Returns the final quote with payment and settlement terms, and the retailer's credit terms. | `order.quote`, `@ondc/org/settlement_basis`, `@ondc/org/settlement_window`, `@ondc/org/settlement_details`, `credit_limit`, `valid_till` |
| `/confirm` | Buyer app | Places the order. For prepaid it carries the payment as `PAID`; for cash on delivery as `NOT-PAID`. | `order.id`, `order.payment` (`ON-ORDER`/`ON-FULFILLMENT`) |
| `/on_confirm` | Seller app | Accepts the order into the seller's system: order state `Created`, delivery fulfillment `Pending`. | `order.state`, `order.fulfillments[].state` |
| `/on_status` | Seller app (unsolicited) | Reports each step of delivery (Accepted, Packed, Agent assigned, Picked up, Out for delivery, Delivered) and of RTO. One message per change. | `order.state`, `fulfillments[].state.descriptor.code` |
| `/track` / `/on_track` | Buyer app / Seller app | Asks for, and returns, live tracking for an order after pickup. | `order_id`, `tracking.url`, `tracking.status` |
| `/cancel` | Buyer app | Cancels a confirmed order before it ships, with a reason code. | `order_id`, `cancellation_reason_id` |
| `/on_cancel` | Seller app | Confirms a buyer cancellation, or (unsolicited) starts an **RTO** when delivery fails. | `order.state`, `RTO` fulfillment, `precancel_state` tag |
| `/update` | Buyer app | Starts a return (`update_target: item`) or sends the refund settlement trail (`update_target: payment`, `settlement_phase: refund`). | `update_target`, `order.items`, `order.payment` |
| `/on_update` | Seller app | Answers an `/update`, or (unsolicited) reports a seller part-cancellation or each step of a return. Always carries the full updated order and quote. | `fulfillments` (`Cancel`, `Return`), `quote`, quote trail |
| `/issue` / `/on_issue` | Buyer app / Seller app | Opens or closes a complaint about an order (IGM 1.0.0), and acknowledges it. | `issue.category`, `issue.sub_category`, `issue.status` |
| `/on_issue_status` | Seller app (unsolicited) | Sends the resolution of a complaint. | `issue.resolution`, `issue_actions` |

---

## Order Lifecycle

An eB2B order goes through two phases. In **pre-order** the two apps agree on the cart, price, offers and terms; nothing is committed. The **order** starts at `/confirm`. From then on the order has an ID and a state, and every change is a message on the same `transaction_id`.

| Phase | Buyer app sends | Seller app answers | What is decided in RETeB2B |
|---|---|---|---|
| Discover | `/search` (broadcast through the Gateway, or seller/provider-targeted) | `/on_search` | Which distributors serve the retailer, with their items, prices, stock, schemes and offers; retailer mapping and retailer-specific terms |
| Select | `/select` | `/on_select` | Stock and serviceability for the cart; item prices, applied offers, delivery charges and taxes; delivery time (`@ondc/org/TAT`) |
| Init | `/init` | `/on_init` | Billing and delivery address, retailer GSTIN/tax details; final quote; payment and settlement terms; retailer credit (`credit_limit`, `valid_till`) |
| Confirm | `/confirm` | `/on_confirm` | Payment type `ON-ORDER` with status `PAID` (prepaid) or `ON-FULFILLMENT` with status `NOT-PAID` (cash on delivery); the order is `Created`, its delivery fulfillment is `Pending` |
| Fulfil | `/track` | `/on_status` (unsolicited), `/on_track` | Accepted, packed, agent assigned, picked up, out for delivery, delivered |
| After order | `/cancel`, `/update`, `/issue` | `/on_cancel`, `/on_update`, `/on_issue`, `/on_issue_status` | Buyer cancellation, seller part-cancellation, RTO, returns, refund settlement, complaints |
| Settle | — (off-network) | — | Settled as agreed in `/on_init` and `/on_confirm` (`@ondc/org/settlement_basis`, `@ondc/org/settlement_window`, `@ondc/org/settlement_details`); refunds are settled through `/update` with `settlement_phase: refund` |

### Order States

The order `state` is what the retailer sees. It follows the state of the order's fulfillments.

| Order state | Meaning |
|---|---|
| `Created` | `/on_confirm` sent. The seller app has the order; the distributor hasn't accepted it yet. |
| `Accepted` | The distributor accepted the order. |
| `In-progress` | The order is being packed, picked up or delivered. |
| `Completed` | The order is delivered. Only returns can change it now. |
| `Cancelled` | The whole order is cancelled: by the buyer before shipping, or because delivery failed (RTO). |

### Delivery Fulfillment States

The seller app reports every step of the `Delivery` fulfillment in an unsolicited `/on_status`, one message per change.

| Fulfillment state | When it is set | Order state | Sent in |
|---|---|---|---|
| `Pending` | As soon as the order is confirmed | `Created`, then `Accepted` | `/on_confirm`, `/on_status` |
| `Packed` | Items packed and ready for pickup | `In-progress` | `/on_status` |
| `Agent-assigned` | Delivery agent assigned | `In-progress` | `/on_status` |
| `Order-picked-up` | Agent collected the order from the distributor | `In-progress` | `/on_status` |
| `Out-for-delivery` | Agent on the way to the retailer | `In-progress` | `/on_status` |
| `Order-delivered` | Handed over; for cash on delivery, payment becomes `PAID` | `Completed` | `/on_status` |
| `Cancelled` | Fulfillment cancelled, or RTO started | `Cancelled` | `/on_cancel` |

The buyer app can send `/track` at any point after pickup; the seller app answers with `/on_track`.

### Lifecycle Rules for RETeB2B Implementations

1. **Terminal states are frozen.** Nothing changes a `Cancelled` order. A `Completed` order changes only through returns.
2. **One message per change.** Every status change is an unsolicited `/on_status`. Every change to order details (part-cancel, return) is an `/on_update`. Changes are never batched.
3. **`/on_update`, `/on_status` and `/on_cancel` carry the full picture:** every item and fulfillment with its current state, the quote and breakup, and the quote trail.
4. **The order value never goes up after confirmation.** It only goes down, by reducing an item's quantity (part-cancel, RTO or return).
5. **Refunds are settled with `/update`.** After a part-cancel or return, the buyer app sends `/update` with `update_target: payment` and the refund settlement details (`settlement_phase: refund`).

---

## Scenarios: Where the Order Branches

### 1. Discovery and Retailer Mapping

| Search type | How it works | Flow |
|---|---|---|
| Broadcast search | Category-level `/search` through the Gateway, with `bap_features`. Each seller app returns distributors, items, schemes and offers, and declares what retailer information it needs (`retailer_info_required`). | 1 |
| P2P search | A seller-targeted `/search` to a specific distributor, returning that provider's catalog with offers, scheme progress and credit information. | 1 |
| Retailer mapping | The buyer app reads `retailer_mapping_required` from the seller's broadcast response, asks the seller which distributor serves each retailer (`retailer_mapping` tags), then sends a provider-targeted search for the retailer. The response has exactly one provider with retailer-specific terms: credit limit, point-of-contact details, offers and scheme progress. | 13 |

### 2. Keeping Catalogs Fresh

Distributors don't need to resend the whole catalog for every change.

| Mode | How it works | Flow |
|---|---|---|
| Push | The buyer app subscribes with `/search` carrying the `catalog_inc` tag, `mode: start`. The seller app pushes unsolicited `/on_search` updates: changed items (price, availability), store closure, and store reopening. The buyer app unsubscribes with `mode: stop`. | 11 |
| Pull | The buyer app first fetches the full catalog, then sends `/search` with `catalog_inc` `start_time` and `end_time`. The seller app returns only the items that changed in that window. | 12 |

### 3. Schemes and Offers

Distributors publish trade schemes as `offers` in the catalog. The buyer app applies them in `/select` (`message.order.offers`), and the seller app validates them and reflects the benefit in the quote. Offer conditions (`qualifier`, for example `min_value` or `item_count`) and benefits (`benefit`, for example `item_value`) are carried as offer tags.

| Offer type | Example |
|---|---|
| `discount` | Percentage off the order (`discp10`) |
| `buyXgetY` | Buy a set quantity, get extra units free (`buy2get3`) |
| `freebie` | A free item with a qualifying purchase (`freebie1`) |
| `slab` | Tiered benefit by quantity or value (`slab1`, `slab2`) |

Offers are tested with both prepaid (Flow 4) and cash on delivery (Flow 5) payment.

### 4. Select: Is Everything in Stock?

The seller app re-checks every item at `/select`. If an item is out of stock, `/on_select` returns `error` `type: DOMAIN-ERROR`, `code: 40002`, listing the affected item IDs, with zero available quantity. The buyer app fixes the cart and sends `/select` again, and the order continues as normal (Flow 9).

### 5. Payment: Prepaid or Cash on Delivery

| Payment | Payment type | Status at `/on_confirm` | When it becomes `PAID` | Flows |
|---|---|---|---|---|
| Prepaid | `ON-ORDER` | `PAID` | At confirmation | 2, 4, 10 |
| Cash on delivery | `ON-FULFILLMENT` | `NOT-PAID` | In the `Order-delivered` `/on_status` | 3, 5 |

### 6. Cancellation: Who Cancels, and When

| Scenario | How it works | Flow |
|---|---|---|
| Buyer cancellation | After `/on_confirm`, the buyer app sends `/cancel` with a `cancellation_reason_id` (for example `002`). The seller app answers with `/on_cancel`; the order and its fulfillment become `Cancelled`. | 6 |
| Seller part-cancellation | The distributor can't supply some items. Right after confirmation the seller app sends an unsolicited `/on_update` with a `Cancel` fulfillment, reduced item quantities and the updated quote. The buyer app sends `/update` with the refund settlement trail. | 8 |
| RTO (Return to Origin) | Delivery fails after `Out-for-delivery` (for example the retailer refuses the order). The seller app sends an unsolicited `/on_cancel` with reason `013`, a new `RTO` fulfillment in `RTO-Initiated`, and a `precancel_state` tag. It then sends `/on_status` when the goods are back with the distributor (`RTO-Delivered`). | 8 |

### 7. Return: After Delivery

After delivery the retailer can return the full order or part of it. The buyer app sends `/update` with the item, quantity and reason. The seller app creates a new `Return` fulfillment and reports each step in `/on_update`:

`Return_Initiated` → `Return_Approved` → `Return_Picked` → `Return_Delivered`

The order stays `Completed` throughout. Once the return is picked up, the buyer app sends `/update` with `update_target: payment` and the refund settlement details, and the seller app acknowledges with `/on_update` (Flow 7).

### 8. Complaints (IGM 1.0.0)

The retailer can raise a complaint about a delivered order, for example a product quality issue (category `ITEM`, sub-category `ITM04`). The buyer app sends `/issue`; the seller app acknowledges with `/on_issue`, sends the resolution in an unsolicited `/on_issue_status`, and the buyer app closes the issue with `/issue` (status `CLOSED`) (Flow 10).

---

## Flow Summary

7 of the 13 flows are mandatory. Open a flow in the **API Walkthrough** to see each call's example payload, its **Sequence Diagram** (the whole flow, with the selected call highlighted), request and response schemas, and validations.

| # | Flow | Group | Status | What it covers |
|---|---|---|---|---|
| 1 | Discovery Flow – Broadcast Search | Catalog | Mandatory | Category-level broadcast search and P2P search; distributors respond with their catalogs, schemes and offers |
| 2 | Order to Confirm to Fulfillment (Prepaid) | Ordering | Optional | The standard order: select, init, confirm with online payment, then status updates and tracking through delivery |
| 3 | Order to Confirm to Fulfillment (COD) | Payment | Mandatory | Same as Flow 2, but the retailer pays cash on delivery |
| 4 | Order to Confirm to Fulfillment with Offers (Prepaid) | Ordering | Optional | Search, then an order with schemes and offers applied, paid online |
| 5 | Order to Confirm to Fulfillment with Offers (COD) | Payment | Mandatory | Search, then an order with schemes and offers applied, paid cash on delivery |
| 6 | Buyer Side Order Cancellation | After the order | Mandatory | The retailer cancels a confirmed order |
| 7 | Buyer Initiated Return (Full Order and Partial Order) | After the order | Mandatory | After delivery, the retailer returns all or part of the order and the refund is settled |
| 8 | Merchant Side RTO and Part Order Cancellation | After the order | Mandatory | The distributor part-cancels items it can't supply; delivery of the rest then fails and the order returns to origin |
| 9 | Out of Stock (Error Code) | Ordering | Mandatory | `/on_select` rejects out-of-stock items with error `40002`; the retailer re-selects and the order completes |
| 10 | Order to Confirm to Fulfillment (Prepaid) with IGM 1.0.0 | Grievances | Optional | A delivered prepaid order followed by a complaint raised, resolved and closed under IGM 1.0.0 |
| 11 | Discovery Flow – Incremental Catalog Push | Catalog | Optional | The buyer app subscribes to catalog changes; the seller pushes item, store-close and store-reopen updates; the buyer app unsubscribes |
| 12 | Discovery Flow – Incremental Catalog Pull | Catalog | Optional | After the full catalog, the buyer app pulls only the items that changed in a time window |
| 13 | Retailer Mapping | Catalog | Optional | The buyer app finds which distributor serves each retailer and retrieves retailer-specific terms (credit limit, POC, scheme progress) |

---

## API Calls in Each Flow

The calls below are listed in the order they run in each flow file (`flows/eB2B/*.yaml`). **Step ID** is the step's `action_id`, as shown in the API Walkthrough. **BAP → BPP** is a request from the buyer app; **BPP → BAP** is a callback from the seller app, marked *unsolicited* when the seller sends it without a request.

The fulfilment steps that most order flows share are written once here and referred to as **Delivery updates**:

| Step ID | Call | Direction | What happens |
|---|---|---|---|
| `on_status_accepted` | `/on_status` | BPP → BAP, unsolicited | The distributor accepts the order (order `Accepted`) |
| `on_status_packed` | `/on_status` | BPP → BAP, unsolicited | Items packed (`Packed`, order `In-progress`) |
| `on_status_agent_assigned` | `/on_status` | BPP → BAP, unsolicited | Delivery agent assigned (`Agent-assigned`) |
| `on_status_picked` | `/on_status` | BPP → BAP, unsolicited | Agent picks up the order (`Order-picked-up`) |
| `track` | `/track` | BAP → BPP | Buyer app asks for live tracking |
| `on_track` | `/on_track` | BPP → BAP | Seller app returns tracking details |
| `on_status_out_for_delivery` | `/on_status` | BPP → BAP, unsolicited | Out for delivery (`Out-for-delivery`) |
| `on_status_order_delivered` | `/on_status` | BPP → BAP, unsolicited | Delivered (`Order-delivered`, order `Completed`); COD payment becomes `PAID` |

The ordering steps `select` → `on_select` → `init` → `on_init` → `confirm` → `on_confirm` work as described in [The APIs](#the-apis).

### Flow 1: Discovery Flow – Broadcast Search

`Discovery_flow_broadcast_search.yaml` · Mandatory

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1 | `search-0` | `/search` | BAP → BPP (via Gateway) | Category-level broadcast search for distributors in the city; publishes the buyer app's static terms and `bap_features` |
| 2 | `on_search` | `/on_search` | BPP → BAP | Catalog: providers, items, offers, and `retailer_info_required` |
| 3 | `search-1` | `/search` | BAP → BPP | P2P search for one provider by provider ID and fulfillment type |
| 4 | `on_search-1` | `/on_search` | BPP → BAP | That provider's catalog with offers, scheme progress and credit information |

### Flow 2: Order to Confirm to Fulfillment (Prepaid)

`Order_to_confirm_to_fulfillment__Prepaid_.yaml` · Optional

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1–2 | `select`, `on_select` | `/select`, `/on_select` | BAP ↔ BPP | Cart, stock check and quote |
| 3–4 | `init`, `on_init` | `/init`, `/on_init` | BAP ↔ BPP | Billing, delivery and tax details; final quote; settlement and credit terms |
| 5–6 | `confirm`, `on_confirm` | `/confirm`, `/on_confirm` | BAP ↔ BPP | Order placed with payment `ON-ORDER` / `PAID`; order `Created` |
| 7–14 | Delivery updates | `/on_status`, `/track`, `/on_track` | | Accepted → Packed → Agent assigned → Picked up → track → Out for delivery → Delivered |

### Flow 3: Order to Confirm to Fulfillment (COD)

`Order_to_confirm_to_fulfillment__cod_.yaml` · Mandatory

The same 14 steps as Flow 2. The difference is the payment: `/confirm` carries `ON-FULFILLMENT` with status `NOT-PAID`, and the payment becomes `PAID` in `on_status_order_delivered`, when the retailer pays the delivery agent.

### Flow 4: Order to Confirm to Fulfillment with Offers (Prepaid)

`Order_to_confirm_to_fulfillment_with_offers__Prepaid_.yaml` · Optional

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1 | `search` | `/search` | BAP → BPP | Discovers distributors and their schemes for the category |
| 2 | `on_search` | `/on_search` | BPP → BAP | Catalog with `offers` (`discount`, `buyXgetY`, `freebie`, `slab`) and their qualifiers and benefits |
| 3 | `select` | `/select` | BAP → BPP | Cart with the offers to apply in `order.offers` |
| 4 | `on_select` | `/on_select` | BPP → BAP | Seller validates the offers; the quote shows the benefit (discount line or free units) |
| 5–8 | `init` … `on_confirm` | `/init`, `/on_init`, `/confirm`, `/on_confirm` | BAP ↔ BPP | As in Flow 2, with the offers carried through to the confirmed order; prepaid |
| 9–16 | Delivery updates | `/on_status`, `/track`, `/on_track` | | Accepted → … → Delivered |

### Flow 5: Order to Confirm to Fulfillment with Offers (COD)

`Order_to_confirm_to_fulfillment_with_offers__cod_.yaml` · Mandatory

The same 16 steps as Flow 4, paid cash on delivery (`ON-FULFILLMENT`, `NOT-PAID` until delivery).

### Flow 6: Buyer Side Order Cancellation

`Buyer_Side_Order_Cancellation.yaml` · Mandatory

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1–6 | `select` … `on_confirm` | `/select` … `/on_confirm` | BAP ↔ BPP | The order is placed |
| 7 | `cancel` | `/cancel` | BAP → BPP | Retailer cancels the order before it ships, with `cancellation_reason_id` (for example `002`) |
| 8 | `on_cancel` | `/on_cancel` | BPP → BAP | Order and fulfillment `Cancelled` |

### Flow 7: Buyer Initiated Return (Full Order and Partial Order)

`Buyer_Initiated_Return__Full_Order_and_Partial_Order_.yaml` · Mandatory

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1–6 | `select` … `on_confirm` | `/select` … `/on_confirm` | BAP ↔ BPP | The order is placed |
| 7–12 | `on_status_accepted` … `on_status_order_delivered` | `/on_status` | BPP → BAP, unsolicited | Delivery updates through to `Order-delivered` (this flow has no `/track` step) |
| 13 | `update_return` | `/update` | BAP → BPP | Retailer asks to return all or some items, with quantity and reason |
| 14 | `on_update_return_init` | `/on_update` | BPP → BAP | Seller creates a `Return` fulfillment in `Return_Initiated` |
| 15 | `on_update_return_approved` | `/on_update` | BPP → BAP, unsolicited | Return approved (`Return_Approved`) |
| 16 | `on_update_return_picked` | `/on_update` | BPP → BAP, unsolicited | Returned goods picked up (`Return_Picked`); the quote is reduced |
| 17 | `update_settlement_trail` | `/update` | BAP → BPP | Buyer app sends the refund settlement (`update_target: payment`, `settlement_phase: refund`) |
| 18 | `on_update_settlement_trail` | `/on_update` | BPP → BAP | Seller app acknowledges the refund settlement |

### Flow 8: Merchant Side RTO and Part Order Cancellation

`Merchant_Side_RTO_and_Part_Order_Cancellation_Flow.yaml` · Mandatory

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1–6 | `select` … `on_confirm` | `/select` … `/on_confirm` | BAP ↔ BPP | The order is placed |
| 7 | `on_update_part_cancel` | `/on_update` | BPP → BAP, unsolicited | Distributor can't supply some items: a `Cancel` fulfillment, reduced quantities and updated quote |
| 8 | `update_settlement_trail` | `/update` | BAP → BPP | Buyer app sends the refund settlement for the part-cancelled items |
| 9–12 | `on_status_packed` … `on_status_out_for_delivery` | `/on_status` | BPP → BAP, unsolicited | The rest of the order is packed, assigned, picked up and sent out for delivery |
| 13 | `on_cancel_rto` | `/on_cancel` | BPP → BAP, unsolicited | Delivery fails: reason `013`, a new `RTO` fulfillment in `RTO-Initiated`, `precancel_state` tag; order `Cancelled` |
| 14 | `on_status_rto_delivered` | `/on_status` | BPP → BAP, unsolicited | Goods are back with the distributor (`RTO-Delivered`) |

### Flow 9: Out of Stock (Error Code)

`Out_of_Stock_Error_code_.yaml` · Mandatory

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1 | `select0` | `/select` | BAP → BPP | First cart, which includes an item that is out of stock |
| 2 | `on_select_out_of_stock` | `/on_select` | BPP → BAP | `error` `DOMAIN-ERROR` `40002` listing the out-of-stock item IDs, with zero available quantity |
| 3 | `select` | `/select` | BAP → BPP | Corrected cart without the unavailable items |
| 4 | `on_select` | `/on_select` | BPP → BAP | Normal quote |
| 5–8 | `init` … `on_confirm` | `/init` … `/on_confirm` | BAP ↔ BPP | The order is placed |
| 9–16 | Delivery updates | `/on_status`, `/track`, `/on_track` | | Accepted → … → Delivered |

### Flow 10: Order to Confirm to Fulfillment (Prepaid) with IGM 1.0.0

`Order_to_confirm_to_fulfillment__Prepaid_with_igm_1.0.0.yaml` · Optional

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1–14 | `select` … `on_status_order_delivered` | | | The prepaid order of Flow 2, through to delivery |
| 15 | `issue_open_100` | `/issue` | BAP → BPP | Retailer raises a complaint (category `ITEM`, sub-category `ITM04`) |
| 16 | `on_issue_processing_100` | `/on_issue` | BPP → BAP | Seller app acknowledges; issue is `PROCESSING` |
| 17 | `on_issue_resolved_100` | `/on_issue_status` | BPP → BAP, unsolicited | Seller app sends the resolution |
| 18 | `issue_close_100` | `/issue` | BAP → BPP | Retailer accepts the resolution; issue `CLOSED` |

### Flow 11: Discovery Flow – Incremental Catalog Push

`Discovery_Flow_incremental_catalog_push.yaml` · Optional

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1 | `search_inc` | `/search` | BAP → BPP | Subscribe to catalog changes (`catalog_inc`, `mode: start`) |
| 2 | `on_search_inc` | `/on_search` | BPP → BAP, unsolicited | Pushes only the item whose price or availability changed |
| 3 | `on_search_inc_close` | `/on_search` | BPP → BAP, unsolicited | Pushes a store closure for a provider location |
| 4 | `on_search_inc_open` | `/on_search` | BPP → BAP, unsolicited | Pushes the store reopening |
| 5 | `search_inc_stop` | `/search` | BAP → BPP | Unsubscribe (`catalog_inc`, `mode: stop`) |

### Flow 12: Discovery Flow – Incremental Catalog Pull

`Discovery_Flow_incremental_catalog_pull.yaml` · Optional

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1 | `search_1` | `/search` | BAP → BPP | Baseline broadcast search |
| 2 | `on_search1` | `/on_search` | BPP → BAP | The full catalog: the reference point for later pulls |
| 3 | `search_inc_pull` | `/search` | BAP → BPP | Pull changes with `catalog_inc` `start_time` and `end_time` |
| 4 | `on_search_inc_pull` | `/on_search` | BPP → BAP | Only the items that changed in that window |

### Flow 13: Retailer Mapping

`Retailer_Mapping.yaml` · Optional

| # | Step ID | Call | Direction | What happens |
|---|---|---|---|---|
| 1 | `search-0` | `/search` | BAP → BPP (via Gateway) | Broadcast search declaring `bap_features` `030`/`031`, so the buyer app learns whether the seller needs retailer mapping |
| 2 | `on_search-0` | `/on_search` | BPP → BAP | Publishes `retailer_mapping_required` in `bpp/descriptor.tags`, plus the distributors |
| 3 | `search-1` | `/search` | BAP → BPP | Seller-targeted lookup: which distributors serve these retailers (`retailer_mapping` tags) |
| 4 | `on_search-1` | `/on_search` | BPP → BAP | Retailer-to-provider mappings, with a `provider_id` for each retailer |
| 5 | `search-2` | `/search` | BAP → BPP | Provider-targeted P2P search for one retailer, identified in `fulfillment.customer` |
| 6 | `on_search-2` | `/on_search` | BPP → BAP | Exactly one provider with that retailer's terms: credit limit, POC details, offers and scheme progress |
