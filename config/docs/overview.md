# Retail Fashion

---

## Overview

Retail Fashion covers clothing, footwear, bags, jewellery and fashion accessories. A buyer browses sellers in a buyer app, builds a cart and places the order, and the seller packs the order and delivers it.

Buying fashion online isn't new. What ONDC changes is how buyers and sellers reach each other. Today a seller typically lists separately on each platform it wants to sell through, and a buyer sees only the sellers that platform has signed up. On ONDC, one buyer app shows catalogs from many sellers, such as fashion brands, boutiques, handloom sellers and multi-brand retailers, and one seller reaches buyers on every buyer app, through a single open protocol. The seller still owns its catalog, prices, stock, packing, delivery and after-sales service; ONDC standardizes the messages used to discover products, place orders, track delivery, and handle cancellations, returns and grievances.

Fashion is different from other retail categories because the same product comes in many sizes and colours, and buyers can't try it on before they buy. Catalogs group variants of one product, show a size chart, fabric and care details, and a return window. Returns for size or fit are common, so the return flow is a core part of this spec, along with cancellations and the seller cancelling items it can't supply.

Payment is prepaid and collected by the buyer app, which settles with the seller later. Cash on delivery is also supported, with payment collected at the door. The seller manages delivery, within the city or across cities.

Compared with version 1.2.0, version 1.2.5 adds:

- **Changes after the order**: Buyer instructions and delivery address change after confirmation, and a delivery OTP sent by the seller for handover.
- **Payments and commercials**: Cash on Delivery.
- **Products and sellers**: Seller credentials (for example GI).
- **Reverse flows**: Replacement with reverse QC, cancelling a return request, forced cancellation, seller cancellation with RTO.
- **Catalog**: Catalog rejection by the buyer app.

This guide explains the Retail Fashion use case and end-to-end order journey from a business and product perspective, before covering the corresponding technical specifications and API flows. Network interactions in this guide reference the ONDC:RET12 domain, version 1.2.5 (use case `FASHION`).

## Participants

| Participant | What This Means |
|-------------|-----------------|
| Buyer | The person ordering through a buyer app. |
| Buyer App (BAP) | Where the buyer searches, builds a cart, pays, tracks the order and raises complaints. It usually collects the payment and settles with the seller later. |
| Seller App (BPP) | Represents fashion brands, boutiques, handloom sellers and multi-brand retailers. It publishes the catalog, checks stock and serviceability, prices and confirms the order, manages packing and delivery, and handles cancellations, RTO, returns and replacements. |
| Logistics Provider | Picks up from the store and delivers to the buyer. Arranged by the seller app. |
| Gateway | Forwards a buyer app's `/search` to every seller app serving that city for `ONDC:RET12`. |

## The User Journey

The Retail Fashion journey takes a buyer from finding a seller to receiving the order. In the pre-order stages the two apps agree on the cart, price and terms, and nothing is committed. The order starts at confirmation, once the payment terms are fixed; from then on it has an ID and a state, and every change is a message on the same `transaction_id`. The journey consists of the following stages:

```mermaid
flowchart TB
    subgraph PRE["Pre-order: cart, price and terms agreed"]
        direction LR
        D["1. Discover<br/>/search, /on_search"]
        S["2. Select<br/>/select, /on_select"]
        I["3. Init<br/>/init, /on_init"]
        D --> S --> I
    end
    subgraph ORD["Order: confirmed, with an order ID"]
        direction LR
        C["4. Confirm<br/>/confirm, /on_confirm"]
        F["5. Fulfil<br/>/on_status, /track, /on_track"]
        C --> F
    end
    PRE --> ORD
    ORD --> A["After the order<br/>/cancel, /update, /issue<br/>cancel, RTO, return, replacement, refund, complaint"]
    ORD --> P["Settle, off-network<br/>the collecting app settles<br/>as agreed in /on_init"]
```

Every call is asynchronous. The sender receives only an acknowledgement on the same HTTP call, and the real answer comes later as a separate `on_<action>` call in the other direction. An ACK only means the message passed schema and signature checks; a business failure, such as an out-of-stock item, comes back inside the callback as an `error` object.

### 1. Product Discovery

The buyer looks for sellers that serve their location and browses their catalogs. Each catalog can carry:

- Seller name, location and serviceable area
- Products with images, brand and description
- Variants such as size and colour, grouped under one product
- Size chart, material or fabric, and care instructions
- MRP, selling price and stock availability
- Return window, and statutory details such as manufacturer or packer, and country of origin

Network interaction:

| API | Description |
|-----|-------------|
| `/search` | The buyer app queries the network for sellers in the buyer's city, through the Gateway. |
| `/on_search` | Each seller app returns its catalog, showing which sellers serve the buyer, with their items, prices and stock. |

Sellers don't need to resend the whole catalog for every change. They can push changes as they happen, or the buyer app can pull only the items changed after a given time (see Additional Scenarios).

### 2. Cart Selection and Quote

The buyer adds items to the cart. Each size and colour is stocked separately, so the seller app re-checks every item at `/select`.

Network interaction:

| API | Description |
|-----|-------------|
| `/select` | The buyer app sends the cart: items, quantities and the delivery location. |
| `/on_select` | The seller app confirms stock and serviceability and returns the quote: item prices, delivery and packing charges, taxes, delivery time (`@ondc/org/TAT`). |

The quote total is `quote.price`; `quote.breakup` has one line per item plus `delivery`, `packing`, `tax`, `discount` and `misc` lines (`@ondc/org/title_type`).

### 3. Checkout

The buyer enters the delivery address and billing details, and the two apps agree on the final terms of the order.

Network interaction:

| API | Description |
|-----|-------------|
| `/init` | The buyer app sends the delivery address and billing details. |
| `/on_init` | The seller app returns the final quote and the payment, cancellation, return and settlement terms. |

If the buyer changes the delivery address, or `/on_init` comes back with a smaller cart, the buyer app must send `/select` again.

### 4. Payment and Order Confirmation

The buyer pays online in the buyer app (`payment.type` `ON-ORDER`, `collected_by` `BAP`) or chooses cash on delivery (`ON-FULFILLMENT`), and the buyer app places the order with the seller.

Network interaction:

| API | Description |
|-----|-------------|
| `/confirm` | The buyer app places the order, with the payment marked `PAID`, or `NOT-PAID` for cash on delivery. |
| `/on_confirm` | The seller app confirms the order. The order is `Created`, its delivery fulfillment is `Pending`. |

### 5. Fulfilment and Tracking

The seller accepts the order, packs it and hands it to a delivery agent, who delivers it to the buyer. The seller app reports each step as it happens, one message per change, and the buyer can ask for live tracking. The seller arranges delivery through its own fleet or a logistics provider, within the city or across cities.

Network interaction:

| API | Description |
|-----|-------------|
| `/on_status` (unsolicited) | The seller app reports each change: accepted, packed, agent assigned, picked up, out for delivery and delivered. |
| `/track` | The buyer app asks for live tracking of the order. |
| `/on_track` | The seller app returns the tracking details. |

### 6. Settlement

Settlement happens off the network. Whoever collected the payment settles with the other side as agreed in `/on_init`, less the agreed buyer app fee and taxes such as TCS or TDS. Refunds from cancellations, RTO and returns reduce the amount settled.

## Additional Scenarios

When a cancellation, RTO or return lowers the order value, the seller app records the change as a quote trail, and the buyer app works out the refund from it. After a part-cancellation, RTO or return, the buyer app sends `/update` with the settlement details for the refund.

### 1. Out of Stock at Selection

If an item in the cart is no longer available, the seller app rejects the selection and the buyer fixes the cart before continuing.

Network interaction:

| API | Description |
|-----|-------------|
| `/select` | The buyer app sends the cart. |
| `/on_select` | The seller app returns error `40002` with the items that are out of stock. The buyer app updates the cart and sends `/select` again. |

This is tested two ways: in one, the order stops at the error; in the other, the buyer fixes the cart, selects again and completes the order.

### 2. Buyer Cancellation

The buyer can cancel a confirmed order before it is shipped. Cancellation fees follow the terms agreed in `/on_init`, which are set per fulfillment state and reason code.

Network interaction:

| API | Description |
|-----|-------------|
| `/cancel` | The buyer app cancels the order with a reason code. |
| `/on_cancel` | The seller app confirms the cancellation. The order is `Cancelled`. |

A forced cancellation is for an order that is already out for delivery. The buyer app first sends `/cancel` with the `force` param set to `no`, which the seller can refuse within `ttl_response`. It then sends `/cancel` again with `force` set to `yes`, and the seller app must cancel the order.

### 3. Seller Part-Cancellation

If the seller can't supply some items after the order is confirmed, the seller app cancels just those items. A `Cancel` fulfillment is added for them, the quote is reduced and the rest of the order continues.

Network interaction:

| API | Description |
|-----|-------------|
| `/on_update` (unsolicited) | The seller app sends the reduced order: the cancelled items, the updated quote and the quote trail. |
| `/update` | The buyer app sends the settlement details for the refund. |
| `/on_update` | The seller app confirms the updated settlement. |

### 4. Return to Origin (RTO)

RTO starts when the buyer refuses the order or can't be reached at the address. The order goes back to the seller and the buyer is refunded.

Network interaction:

| API | Description |
|-----|-------------|
| `/on_cancel` (unsolicited) | The seller app cancels the order with reason code `013` and adds an `RTO` fulfillment. |
| `/update` | The buyer app sends the settlement details for the refund. |
| `/on_update` | The seller app confirms the settlement. |
| `/on_status` (unsolicited) | The seller app reports the RTO fulfillment: `RTO-Initiated`, then `RTO-Delivered` when the items reach the seller, or `RTO-Disposed` if they are not taken back. |

### 5. Returns After Delivery

A buyer can return a delivered item within its return window from the catalog (`@ondc/org/return_window`), for the full order or part of it. The order stays `Completed` throughout.

Network interaction:

| API | Description |
|-----|-------------|
| `/update` | The buyer app requests the return with the item, quantity and reason. |
| `/on_update` | The seller app adds a `Return` fulfillment. |
| `/on_update` (unsolicited) | The seller app reports each step of the return: `Return_Initiated`, `Return_Approved`, `Return_Picked` and `Return_Delivered`, or `Liquidated` when the item is not picked up. The refund is triggered at `Return_Picked` or `Liquidated`. |
| `/update` | The buyer app sends the settlement details for the refund. |

The buyer can also withdraw a return before it is completed. After raising a return, the buyer can withdraw it before the item is picked up. The buyer app sends `/cancel` for the return request and the seller confirms it through `/on_cancel`.

**Replacement.** The buyer asks for a replacement of a damaged or wrong item. The seller approves it, a reverse quality check (QC) is done at pickup, the item goes back to the seller, and a replacement is packed and delivered.

### 6. Variations on the Standard Order

Version 1.2.5 adds flows that change one part of the standard order: how it is paid for, how it is delivered, or what goes in the cart.

| Variation | What changes |
|-----------|--------------|
| Cash on delivery | The buyer chooses to pay at delivery. The order is placed with payment type `ON-FULFILLMENT` and payment status `NOT-PAID`. When the agent collects cash at the door, the seller sends the delivered status with the payment marked `PAID`. |
| Buyer instructions | After the order is confirmed and before dispatch, the buyer can send delivery instructions (for example "call on arrival") and correct the delivery address. The seller acknowledges each change through `/on_update`, and sends a delivery OTP through `/on_update` before handover. |
| Seller credentials | Sellers can share credentials such as a Geographical Indication (GI) certificate in `provider.creds`. These are carried with the order so the buyer app can display them. |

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
| 1 | Created | `/on_confirm` sent. The seller app has the order; the seller hasn't accepted it yet. |
| 2 | Accepted | The seller accepted the order. Cancellation terms from `/on_init` apply from here. |
| 3 | In-progress | The order is being packed, picked up or delivered. |
| 4 | Completed | The order is delivered. Only returns can change it now. |
| 5 | Cancelled | The whole order is cancelled: by the buyer before shipping, or because delivery failed (RTO). Nothing changes a cancelled order. |

## Delivery Fulfillment States

| # | Fulfillment State | Description |
|---|-------------------|-------------|
| 1 | Pending | As soon as the order is confirmed. The order is `Created`, then `Accepted`. |
| 2 | Packed | Items packed and ready for pickup. The order is `In-progress`. |
| 3 | Agent-assigned | Delivery agent assigned; name and phone shared. The order is `In-progress`. |
| 4 | Order-picked-up | Agent collected the order from the store. The order is `In-progress`. |
| 5 | Out-for-delivery | Agent on the way to the buyer. The order is `In-progress`. |
| 6 | Order-delivered | Handed over, with the delivery time; for cash on delivery, payment becomes `PAID`. The order is `Completed`. |
| 7 | Cancelled | Fulfillment cancelled, or RTO started. The order is `Cancelled`. |

> **Design Note**: Every status change is its own unsolicited `/on_status`, and every change to order details (part-cancellation, return) its own `/on_update`; changes are never batched. Each of these messages carries the full picture: every item and fulfillment with its current state, the quote and breakup, the quote trail and the settlement trail. The order value never goes up after confirmation; it only goes down, and only by reducing an item's quantity.

## Issue and Grievance Management

A buyer can raise a complaint about a delivered order, for example a wrong size, a damaged product or a missing item. Complaints run on their own `/issue` and `/on_issue` messages, linked to the same order.

RET12 supports two versions of IGM:

- **IGM 1.0.0**: the buyer opens an issue, the seller acknowledges it and sends the resolution through `/on_issue_status`, and the buyer closes it.
- **IGM 2.0.0**: adds information requests, resolution acceptance or rejection, and escalation. An accepted resolution can start a replacement or a return on the order through `/on_update`.
