# Retail Grocery

---

## Overview

Retail Grocery covers everyday household purchases: packaged foods, staples such as atta, rice and pulses, fruits and vegetables, dairy and daily essentials. A buyer browses stores near them in a buyer app, builds a cart, pays online, and the store packs the order and delivers it, usually within hours.

Ordering groceries online isn't new. What ONDC changes is how buyers and stores reach each other. Today a store typically lists separately on each platform it wants to sell through, and a buyer sees only the stores that platform has signed up. On ONDC, one buyer app shows catalogs from many grocery sellers, and one seller reaches buyers on every buyer app, through a single open protocol. The seller still owns its catalog, prices, stock, packing, delivery and after-sales service; ONDC standardizes the messages used to discover products, place orders, track delivery, and handle cancellations, returns and grievances.

Grocery is different from other retail categories because orders are frequent, local and time-sensitive. Stores serve a small delivery radius, stock and prices change several times a day, many items are perishable, and packaged items must carry statutory details under the Legal Metrology (Packaged Commodities) Rules and FSSAI requirements. That is why this specification puts weight on stock checks before an order is placed, frequent catalog updates, and seller-side cancellation of items that can't be supplied.

Payment is prepaid and collected by the buyer app, which settles with the seller later. Delivery is hyperlocal: one store, one rider, one buyer.

This guide explains the Retail Grocery use case and end-to-end order journey from a business and product perspective, before covering the corresponding technical specifications and API flows. Network interactions in this guide reference the ONDC:RET10 domain, version 1.2.0 (use case `GROCERY`).

## Participants

| Participant | What This Means |
|-------------|-----------------|
| Buyer | The person ordering groceries through a buyer app. |
| Buyer App (BAP) | The application where the buyer searches, builds a cart, pays, tracks the order and raises complaints. It collects the payment and settles with the seller. When the buyer app arranges delivery itself, it also manages the rider. |
| Seller App (BPP) | Represents supermarkets, kirana stores and D2C grocery brands. It publishes the catalog, checks stock and serviceability, prices and confirms the order, manages packing and delivery, and handles cancellations, returns to origin (RTO), returns and replacements. |
| Logistics Provider | Picks up the order from the store and delivers it to the buyer. Usually arranged by the seller app, or by the buyer app when it delivers the order itself. |
| Gateway | Forwards a buyer app's `/search` to every seller app serving that city for `ONDC:RET10`. |

## The User Journey

The Retail Grocery journey takes a buyer from finding a store to receiving the order. In the pre-order stages the two apps agree on the cart, price and terms, and nothing is committed. The order starts at confirmation, after the buyer has paid; from then on it has an ID and a state, and every change is a message on the same `transaction_id`. The journey consists of the following stages:

```mermaid
flowchart TB
    subgraph PRE["Pre-order: cart, price and terms agreed"]
        direction LR
        D["1. Discover<br/>/search, /on_search"]
        S["2. Select<br/>/select, /on_select"]
        I["3. Init<br/>/init, /on_init"]
        D --> S --> I
    end
    subgraph ORD["Order: paid, with an order ID"]
        direction LR
        C["4. Confirm<br/>/confirm, /on_confirm"]
        F["5. Fulfil<br/>/on_status, /track, /on_track"]
        C --> F
    end
    PRE --> ORD
    ORD --> A["After the order<br/>/cancel, /update, /issue<br/>cancel, RTO, return, refund, complaint"]
    ORD --> P["Settle, off-network<br/>buyer app pays the seller<br/>as agreed in /on_init"]
```

Every call is asynchronous. The sender receives only an acknowledgement on the same HTTP call, and the real answer comes later as a separate `on_<action>` call in the other direction. An ACK only means the message passed schema and signature checks; a business failure, such as an out-of-stock item, comes back inside the callback as an `error` object.

### 1. Product Discovery

The buyer looks for stores that deliver to their location and browses their catalogs. Each catalog carries the store's name, location, timings and serviceable area; categories and items with images and descriptions; MRP, selling price, unit and pack size; stock availability; and, for packaged items, the manufacturer's name and address, month and year of packing, and consumer care contact.

Network interaction:

| API | Description |
|-----|-------------|
| `/search` | The buyer app queries the network for grocery stores in the buyer's city, through the Gateway. |
| `/on_search` | Each seller app returns its catalog: stores, items, prices and stock. |

Sellers don't need to resend the whole catalog for every change. They can push changes as they happen, or the buyer app can pull only the items changed after a given time (see Additional Scenarios).

### 2. Cart Selection and Quote

The buyer adds items to the cart. Because stock changes fast in grocery, the seller app re-checks every item, along with whether the store can deliver to the buyer's location, before quoting.

Network interaction:

| API | Description |
|-----|-------------|
| `/select` | The buyer app sends the cart: items, quantities and the delivery location. |
| `/on_select` | The seller app confirms stock and serviceability and returns the quote: item prices, delivery and packing charges, taxes and the delivery time (`@ondc/org/TAT`). |

The quote total is `quote.price`; `quote.breakup` has one line per item plus `delivery`, `packing`, `tax`, `discount` and `misc` lines.

### 3. Checkout

The buyer enters the delivery address and billing details, and the two apps agree on the final terms of the order.

Network interaction:

| API | Description |
|-----|-------------|
| `/init` | The buyer app sends the delivery address and billing details. |
| `/on_init` | The seller app returns the final quote and the payment, cancellation, return and settlement terms. |

If the buyer changes the delivery address, or `/on_init` comes back with a smaller cart, the buyer app must send `/select` again.

### 4. Payment and Order Confirmation

The buyer pays online in the buyer app (`payment.type` `ON-ORDER`, `collected_by` `BAP`), and the buyer app places the order with the seller.

Network interaction:

| API | Description |
|-----|-------------|
| `/confirm` | The buyer app places the order with the payment marked `PAID`. |
| `/on_confirm` | The seller app confirms the order. It is `Created`, and its delivery fulfillment is `Pending`. |

### 5. Fulfilment and Tracking

The store accepts the order, packs it and hands it to a rider, who delivers it to the buyer. The seller app reports each step as it happens, one message per change, and the buyer can ask for the rider's live location.

Network interaction:

| API | Description |
|-----|-------------|
| `/on_status` (unsolicited) | The seller app reports each change: accepted, packed, rider assigned, picked up, out for delivery and delivered. |
| `/track` | The buyer app asks for live tracking of the order. |
| `/on_track` | The seller app returns the tracking details. |

### 6. Settlement

Settlement happens off the network. Because the buyer app collected the payment, it pays the seller as agreed in `/on_init`, less the agreed buyer app fee and taxes such as TCS or TDS. Refunds from cancellations, RTO and returns reduce the amount settled.

## Additional Scenarios

When a cancellation, RTO or return lowers the order value, the seller app records the change as a quote trail, and the buyer app works out the refund from it. After a part-cancellation, RTO or return, the buyer app sends `/update` with the settlement details for the refund.

### 1. Out of Stock at Selection

If an item in the cart is no longer available, the seller app rejects the selection and the buyer fixes the cart before continuing.

Network interaction:

| API | Description |
|-----|-------------|
| `/select` | The buyer app sends the cart. |
| `/on_select` | The seller app returns error `40002` with the items that are out of stock. The buyer app updates the cart and sends `/select` again. |

### 2. Buyer Cancellation

The buyer can cancel a confirmed order before it is shipped. Cancellation fees follow the terms agreed in `/on_init`, which are set per fulfillment state and reason code.

Network interaction:

| API | Description |
|-----|-------------|
| `/cancel` | The buyer app cancels the order with a reason code. |
| `/on_cancel` | The seller app confirms the cancellation. The order is `Cancelled`. |

### 3. Seller Part-Cancellation

If the store can't supply some items after the order is confirmed, the seller app cancels just those items. A `Cancel` fulfillment is added for them, the quote is reduced and the rest of the order continues.

Network interaction:

| API | Description |
|-----|-------------|
| `/on_update` (unsolicited) | The seller app sends the reduced order: the cancelled items, the updated quote and the quote trail. |
| `/update` | The buyer app sends the settlement details for the refund. |
| `/on_update` | The seller app confirms the updated settlement. |

### 4. Return to Origin (RTO)

RTO starts when the buyer refuses the order or can't be reached at the address. The order goes back to the store and the buyer is refunded.

Network interaction:

| API | Description |
|-----|-------------|
| `/on_cancel` (unsolicited) | The seller app cancels the order with reason code `013` and adds an `RTO` fulfillment. |
| `/update` | The buyer app sends the settlement details for the refund. |
| `/on_update` | The seller app confirms the settlement. |
| `/on_status` (unsolicited) | The seller app reports the RTO fulfillment: `RTO-Initiated`, then `RTO-Delivered` when the items reach the store, or `RTO-Disposed` if they are not taken back. |

### 5. Returns After Delivery

A buyer can return a delivered item within its return window from the catalog (`@ondc/org/return_window`), for the full order or part of it. The order stays `Completed` throughout.

Network interaction:

| API | Description |
|-----|-------------|
| `/update` | The buyer app requests the return with the item, quantity and reason. |
| `/on_update` | The seller app adds a `Return` fulfillment. |
| `/on_update` (unsolicited) | The seller app reports each step of the return: `Return_Initiated`, `Return_Approved`, `Return_Picked` and `Return_Delivered`, or `Liquidated` when the item is not picked up. The refund is triggered at `Return_Picked` or `Liquidated`. |
| `/update` | The buyer app sends the settlement details for the refund. |

### 6. Delivery by the Buyer App

Instead of the seller arranging delivery (`Delivery`), the buyer app can deliver the order through its own logistics provider (`Buyer-Delivery`). The seller app's quote then has packing charges but no delivery charge, plus the time to get the order ready and the package weight and dimensions. Delivery states are reported the other way round.

Network interaction:

| API | Description |
|-----|-------------|
| `/update` | The buyer app reports each delivery state to the seller app. |
| `/on_update` | The seller app acknowledges each state and marks the order complete once it is delivered. |

A store can also offer `Self-Pickup` in its catalog, where the buyer collects the order from the store.

### 7. Catalog Updates and Rejection

Catalogs are kept fresh without resending them in full, and a buyer app can reject a catalog that has errors.

Network interaction:

| API | Description |
|-----|-------------|
| `/on_search` (unsolicited) | The seller app pushes catalog changes, such as a new price or an item going out of stock, as they happen. |
| `/search` | The buyer app pulls only the items changed after a given time. |
| `/on_search` | The seller app returns the changed items. |
| `/catalog_rejection` | The buyer app rejects a catalog with errors, such as a price above MRP, listing each error's type, code and path. |

## Order States

The order state is what the buyer sees. It follows the state of the order's fulfillments.

| # | Order State | Description |
|---|-------------|-------------|
| 1 | Created | `/on_confirm` sent. The seller app has the order; the store hasn't accepted it yet. |
| 2 | Accepted | The store accepted the order. Cancellation terms from `/on_init` apply from here. |
| 3 | In-progress | The order is being packed, picked up or delivered. |
| 4 | Completed | The order is delivered. Only returns can change it now. |
| 5 | Cancelled | The whole order is cancelled: by the buyer before shipping, or because delivery failed (RTO). Nothing changes a cancelled order. |

## Delivery Fulfillment States

| # | Fulfillment State | Description |
|---|-------------------|-------------|
| 1 | Pending | Set as soon as the order is confirmed. The order is `Created`, then `Accepted`. |
| 2 | Packed | Items packed and ready for pickup. The order is `In-progress`. |
| 3 | Agent-assigned | Rider assigned; name and phone shared. |
| 4 | Order-picked-up | The rider collected the order from the store. |
| 5 | Out-for-delivery | The rider is on the way to the buyer. |
| 6 | Order-delivered | Handed over to the buyer, with the delivery time. The order is `Completed`. |
| 7 | Cancelled | The fulfillment was cancelled, or RTO started. The order is `Cancelled`. |

> **Design Note**: Every status change is its own unsolicited `/on_status`, and every change to order details (part-cancellation, return) its own `/on_update`; changes are never batched. Each of these messages carries the full picture: every item and fulfillment with its current state, the quote and breakup, the quote trail and the settlement trail. The order value never goes up after confirmation; it only goes down, and only by reducing an item's quantity.

## Issue and Grievance Management

A buyer can raise a complaint about a delivered order, for example a missing item or a damaged pack, through the buyer app. Complaints run on their own `/issue` and `/on_issue` messages, linked to the same order.

RET10 supports two versions of IGM:

- **IGM 1.0.0**: the buyer opens an issue, the seller acknowledges it and sends the resolution through `/on_issue_status`, and the buyer closes it.
- **IGM 2.0.0**: adds information requests, acceptance or rejection of a proposed resolution, and escalation to the grievance officer. An accepted resolution can start a replacement or a return on the order through `/on_update`.

Under IGM 2.0.0 the seller app can also raise an issue against the buyer app, for example when a settlement for a delivered order falls short. The seller app then sends `/issue` and the buyer app answers with `/on_issue`, following the same steps with the roles reversed.
