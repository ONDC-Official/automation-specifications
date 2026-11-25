# ONDC:RETeB2B 1.2.5 — Overview

DigiDukaan(ONDC:RETeB2B) aims to digitize small retailers, including Kirana stores and neighbourhood businesses, helping them increase revenue, improve efficiency, and compete in the digital economy.

Instead of starting with complex B2C operations, DigiDukaan adopts a B2B-first approach on the ONDC Network. As an ONDC-compliant Buyer Application, it enables retailers to digitally procure products from distributors mapped to participating brands through Seller Applications.

It replaces manual ordering via phone calls and WhatsApp with a simple digital process for product discovery, ordering, and tracking. This helps retailers manage stock replenishment, reduce stock-outs, and gradually adopt digital commerce without the complexities of managing B2C operations.
---

## Participants

| Participant | What This Means |
|---|---|
| **Buyer App (BAP)** | Retailer-facing platform that allows retailers to discover products, compare sellers, and place inventory orders. |
| **Seller App (BPP)** | Brand or distributor-facing platform for publishing product catalogs, managing schemes, accepting orders, and handling fulfilment. |
| **Logistics Provider** | Delivery partner responsible for picking up and delivering orders. Delivery is generally arranged by the seller. |
| **Gateway** | ONDC network infrastructure that forwards a Buyer App's `/search` request to relevant Seller Apps based on the domain and city. |

---

## The User Journey

A retailer discovers products from mapped distributors, selects the required items, and places an inventory order through the Buyer App. The retailer can track the order through status updates until delivery. Applicable product schemes and offers may also be applied during the process.

### 1. Discovery flow broadcast search

The retailer searches for products, categories, or mapped distributors through the Buyer App. The search request includes the retailer's location so that relevant Seller Apps can respond with available products and services.

Seller Apps serving that location respond with catalog information, which may include:

- Brand or distributor details and serviceable locations
- Products with images, descriptions, brand, and category
- Product variants, pack sizes, and available configurations
- MRP, selling price, applicable schemes, and stock availability
- Minimum order quantity and other purchase-related conditions
- Fulfilment, return, and cancellation policies, where applicable
- Product details such as manufacturer, packaging, and country of origin

**Network interaction:**

- **`/search`**: The buyer app sends the buyer's search intent and location to the network.
- **`/on_search`**: Each seller app returns its catalog for the buyer's location.

### 2. Discovery Flow incremental catalog pull

An eB2B catalog synchronization flow in which the Buyer App first retrieves the complete product catalog from a distributor and subsequently fetches only the changes made within a specified time period. This helps keep product information, pricing, and stock availability up to date while reducing unnecessary data transfer.

**Network interaction:**

- **`/search`**: The buyer app sends the buyer's search intent and location to the network.
- **`/on_search`**: Each seller app returns its catalog for the buyer's location.
- **`/search`**: Requests catalog changes using the `catalog_inc` tag and a defined time window.
- **`/on_search`**: Returns only the catalog items changed within the requested time window.


### 3. Discovery Flow incremental catalog push

This flow demonstrates how a Buyer App (BAP) subscribes to continuous catalog updates from a Seller Network Participant (SNP), receives unsolicited updates from the seller side, and later unsubscribes.

The pushed updates covered by this flow are:

- An item-level update where price and available quantity have changed.
- A store-location closure update.
- A store-location reopening update.

The BAP starts and stops the subscription through `/search` requests using the `catalog_inc` tag. The SNP sends the catalog changes through unsolicited `/on_search` messages.

**Network interaction:**

- **`/search`**: Subscribe to incremental catalog updates using `catalog_inc.mode = start`
- **`/on_search`**: Push an item update containing changed price and availability.
- **`/on_search`**: Push a store-location closure update.
- **`/on_search`**: Push a store-location reopening update.
- **`/search`**: Unsubscribe using `catalog_inc.mode = stop`.


### 4. Order Processing and Packing

The seller processes the order and packs it. The seller keeps the buyer app updated through unsolicited `/on_status` messages.

| Status update | What it means |
|---|---|
| **Pending** | The seller has received the order and it is waiting to be processed. |
| **Packed** | Items are packed and ready for pickup. |

### 6. Delivery Assignment and Tracking

A delivery agent is assigned and collects the order.

| Status update | What it means |
|---|---|
| **Agent-assigned** | A delivery agent is assigned. The agent's name and phone number are shared. |
| **Order-picked-up** | The agent has collected the order from the seller. |
| **Out-for-delivery** | The agent is on the way to the buyer. |

The buyer app can request live tracking at any point.

**Network interaction:**

- **`/track`**: The buyer app asks for tracking details.
- **`/on_track`**: The seller returns the tracking link or the agent's current location.

### 7. Delivery and Order Completion

The agent hands over the order to the buyer. The seller sends **`Order-delivered`** through `/on_status`, with the delivery time. The order is now `Completed`.

### 8. Settlement

After delivery, settlement follows the terms agreed in `/on_init` and the payment method used for the order.

---

## Additional Scenarios

Beyond the standard delivery journey, this specification supports the following scenarios.

### 1. Out of Stock

If an item is not available when the buyer selects it, the seller reports its availability in the quote:

- **`/on_select`**: The seller returns the quote with the unavailable quantity and out-of-stock error code `40002`.

### 2. Buyer Cancellation

The buyer cancels the order before it is shipped, with a cancellation reason. The seller checks its cancellation terms, cancels the order, and shares any cancellation charges and the refund amount.

### 3. RTO and Part-Cancellation

If some items are not available after confirmation, the seller cancels only those items through an unsolicited `/on_update`, and the buyer app updates the settlement for the partial refund. If delivery then fails (for example the buyer cannot be reached), the seller cancels the order as Return to Origin (RTO) through an unsolicited `/on_cancel`, the buyer app updates the settlement, and the seller confirms when the order is back.

### 4. Return

After delivery, the buyer can return eligible items (the full order or some items) within the return window. The seller approves the return, the items are picked up, and the refund is settled once the seller receives them.

### 5. Incremental Catalog Updates

Sellers do not need to resend the full catalog for every change. The configured flows cover both subscription-based pushes and time-window-based pulls:

- **Push**: The buyer app subscribes through `/search`; the seller sends unsolicited `/on_search` updates for item price or availability changes and store closures or reopenings. The buyer app can unsubscribe.
- **Pull**: After a baseline catalog search, the buyer app requests changes for a `start_time`/`end_time` window and the seller returns only changed items.

### 6. Retailer Mapping

The buyer app can discover whether a seller supports retailer mapping, map retailer identifiers to the seller's provider IDs, and then search that provider for retailer-specific terms such as credit limits, points of contact, and scheme progress.

---

## Issue and Grievance Management

A buyer can raise a complaint through the buyer app about an order, an item or the delivery. The buyer app sends it to the seller app, which investigates and resolves it. The configured grievance example uses IGM 1.0.0.

The example grievance process includes:

- **Registration**: The buyer raises the issue, with a description and photos where relevant.
- **Acknowledgement**: The seller confirms receipt and starts processing the issue.
- **Resolution**: The seller proposes a resolution, such as a refund, a replacement, or an explanation with no further action.
- **Closure**: The buyer app closes the issue once it is resolved.

The included IGM 1.0.0 flow uses `/issue` to register and close the complaint, `/on_issue` to acknowledge it, and unsolicited `/on_issue_status` to send the resolution.

---

## Flow Summary

| # | Flow | Requirement | What it covers |
|---|---|---|---|
| 1 | Discovery Flow – Broadcast Search | Mandatory | A buyer broadcasts a category search and receives matching seller catalogs. |
| 2 | Order to Confirm to Fulfillment – Prepaid | – | A prepaid order from item selection through confirmation, fulfillment, and delivery tracking. |
| 3 | Order to Confirm to Fulfillment – COD | Mandatory | A cash-on-delivery order through confirmation, fulfillment, and delivery tracking. |
| 4 | Order to Confirm to Fulfillment with Offers – Prepaid | – | A prepaid order with promotional offers, from discovery through delivery. |
| 5 | Order to Confirm to Fulfillment with Offers – COD | Mandatory | A cash-on-delivery order with offer-based pricing, from discovery through delivery. |
| 6 | Buyer-Side Order Cancellation | Mandatory | The buyer selects, initializes, and confirms an order, then requests cancellation. |
| 7 | Buyer-Initiated Return – Full or Partial Order | Mandatory | The buyer returns a full order or selected items in an order. |
| 8 | Merchant-Side RTO and Part-Order Cancellation | Mandatory | The seller cancels unavailable items and handles a failed delivery as Return to Origin. |
| 9 | Out-of-Stock Error | Mandatory | The seller returns an `/on_select` quote that reports an unavailable item and the out-of-stock error. |
| 10 | Prepaid Order with IGM 1.0.0 | – | A prepaid order and fulfillment flow followed by an IGM 1.0.0 issue. |
| 11 | Incremental Catalog – Push | – | The buyer subscribes to catalog changes and receives item and store status updates before unsubscribing. |
| 12 | Incremental Catalog – Pull | – | The buyer retrieves only catalog changes within a requested time window after a baseline search. |
| 13 | Retailer Mapping | – | The buyer discovers mapping support, maps retailer identifiers, and retrieves retailer-specific provider terms. |

“Mandatory” reflects the `MANDATORY` tag in `config/flows/index.yaml`. In the YAML-defined steps, **[unsolicited]** marks a message the sender pushes on its own, not as a reply to a request.

---

## Configured Protocol Flows


