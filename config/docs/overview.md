# Reconciliation and Settlement Framework (RSF)

---

## Overview

ONDC:NTS10 1.0.0 carries the Reconciliation and Settlement Framework (RSF) between network participants. Money moves outside the protocol: the collector (the app that collected the buyer's payment) pays the receiver's share directly to the receiver's bank account. NTS10 then lets both sides agree on what was paid.

After settling, the collector shares an order book with the settlement details (amount, UTR / settlement reference, bank account, status). The receiver checks it against its own orders and bank statement and answers with a confirmation or the deviations it found.

Settlement is peer to peer. There is no gateway or registry lookup in these calls, because both parties already know each other from the original order.

## Participants

| Participant | What This Means |
| :--- | :--- |
| Collector | The app that collected the payment for the orders and settles the receiver's share. It sends `receiver_recon`. Seen as BAP in the standard flows and as BPP in the reverse flows. |
| Receiver | The app that receives its share and reconciles it against its orders and bank statement. It sends `on_receiver_recon`. Seen as BPP in the standard flows and as BAP in the reverse flows. |

## The User Journey

### 1. Settlement is sent

The collector moves funds to the receiver's bank account, then sends the order book with one `settlement_details` entry per payment made.

Network interaction:

| API | Description |
| :--- | :--- |
| `/receiver_recon` | Collector → receiver: order book with amount, deduction by the collector and settlement reference (UTR). |

### 2. Receiver responds

The receiver reconciles the order book. It confirms orders that match and reports the deviations it found. This response is optional: orders the receiver does not respond to are deemed settled.

Network interaction:

| API | Description |
| :--- | :--- |
| `/on_receiver_recon` | Receiver → collector: confirmation (paid) or deviations (underpaid / overpaid / not received). |

## Additional Scenarios

### 1. Paid appropriately (`Settlement_Paid_In_Full`)

The settled amount plus the collector's deduction equals the order payment amount. The receiver confirms the order as paid.

| API | Description |
| :--- | :--- |
| `/receiver_recon` | Order book with the settlement. |
| `/on_receiver_recon` | Confirmation. |

### 2. Underpaid or overpaid (`Settlement_Underpaid_Or_Overpaid`)

The receiver reports a deviation. The collector settles the difference and sends a second `receiver_recon` with multiple `settlement_details`. The receiver confirms.

| API | Description |
| :--- | :--- |
| `/receiver_recon` | First settlement. |
| `/on_receiver_recon` | Receiver reports an underpaid or overpaid order. |
| `/receiver_recon` | Correction settlement with multiple `settlement_details`. |
| `/on_receiver_recon` | Confirmation. |

### 3. Payment not received (`Settlement_Payment_Not_Received`)

The receiver starts the exchange. It sends an unsolicited `on_receiver_recon` for an order that was not paid. The collector settles it and sends `receiver_recon`, and the receiver confirms.

| API | Description |
| :--- | :--- |
| `/on_receiver_recon` | Unsolicited call flagging the missing settlement. |
| `/receiver_recon` | Collector settles and shares the settlement. |
| `/on_receiver_recon` | Confirmation. |

### 4. Reverse flows

Each scenario above also exists with the roles swapped: the collector is the BPP and the receiver is the BAP (`*_Reverse` flows). The steps are the same.

## Order Recon States

| # | State | Description |
| :--- | :--- | :--- |
| 1 | `recon_status` / `order_recon_status` `01` | Order reconciled as paid. TODO: confirm the full code list from the RSP enums in References. |

## Issue and Grievance Management

Disputes about a settlement are handled outside these calls. TODO: link the IGM guidance for NTS10 when it is published.
