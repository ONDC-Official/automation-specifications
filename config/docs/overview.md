# Reconciliation and Settlement Framework (RSF)

---

## Overview

ONDC:NTS10 2.1.0 carries the Reconciliation and Settlement Framework (RSF) between network participants. It replaces the RSF 1.0 `receiver_recon` / `on_receiver_recon` APIs with `recon` and `on_recon`. When a settlement fails because of an order or order amount mismatch, the collector and the receiver use these APIs to work out the difference. The flow is bi-directional: either side can start it.

Money moves outside the protocol. `recon` shares the order, its quote breakup and the settlements held. `on_recon` answers with agreement, the difference per settlement, or an error.

Calls go directly between the two parties. There is no gateway or registry step.

## Participants

| Participant | What This Means |
| :--- | :--- |
| Collector | Collects the payment for orders and settles the receiver's share. Sends `recon`. |
| Receiver | Receives its share and reconciles it against its orders. Sends `on_recon`. |
| Buyer app (BAP) / Seller app (BPP) | Either can be the collector. The standard flows start from the BAP. The `*_Seller_Initiated` flows start from the BPP. |

## The User Journey

### 1. Recon is raised

The collector sends the order, its quote breakup and its settlements.

Network interaction:

| API | Description |
| :--- | :--- |
| `/recon` | Collector → receiver: order, quote breakup and settlements (amount, commission, withholding amount, TCS, TDS, adjustment amounts, `receiver_status`). |

### 2. Receiver responds

The receiver compares the order and settlements with its own records.

Network interaction:

| API | Description |
| :--- | :--- |
| `/on_recon` | Receiver → collector: `recon_accord` true when it agrees, `recon_accord` false with the `diff_value` per settlement when it does not, or an error such as 70030 (Invalid Order Id). |

## Additional Scenarios

### 1. Fully paid (`Settlement_Full_Paid`)

All settlements are `SETTLED`. The receiver agrees with no difference in amount.

| API | Description |
| :--- | :--- |
| `/recon` | All settlements SETTLED. |
| `/on_recon` | `recon_accord` true. |

### 2. Underpaid or overpaid (`Settlement_Underpaid_Or_Overpaid`)

The receiver disagrees and reports the difference per unsettled settlement. The collector sends `recon` again agreeing to the receiver's values, and the receiver agrees.

| API | Description |
| :--- | :--- |
| `/recon` | Collector's settlements. |
| `/on_recon` | `recon_accord` false with `diff_value` per unsettled settlement. |
| `/recon` | Collector agrees to the receiver's values. |
| `/on_recon` | `recon_accord` true. |

### 3. Order mismatch (`Settlement_Order_Mismatch`)

The receiver cannot match the order and responds with an error.

| API | Description |
| :--- | :--- |
| `/recon` | Collector's order and settlements. |
| `/on_recon` | Error 70030 (Invalid Order Id). |

### 4. Seller-initiated flows

Each scenario also exists with the seller (BPP) as the collector and the buyer (BAP) as the receiver: `Settlement_Full_Paid_Seller_Initiated`, `Settlement_Underpaid_Or_Overpaid_Seller_Initiated` and `Settlement_Order_Mismatch_Seller_Initiated`. The steps are the same.

## Settlement Rules

- `receiver_status` is sent in `recon`. `collector_status` and `receiver_status` are sent in `on_recon`.
- `adjustment_amount[]` carries `ref_id`, `ref_type` (ORDER, SETTLEMENT or PENALTY), `currency` and `value`.
- `diff_value` is sent only in `on_recon`, only while `recon_accord` is false, and never for a SETTLED settlement.

## Issue and Grievance Management

Disputes about a settlement are handled outside these calls. TODO: link the IGM guidance for NTS10 when it is published.
