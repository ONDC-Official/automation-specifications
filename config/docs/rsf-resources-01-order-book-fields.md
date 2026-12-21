# Order Book Fields

Fields carried in `message.orderbook.orders[]` of `receiver_recon`, as used by the NTS10 1.0.0 flows.

| Field | Description |
| :--- | :--- |
| `id` | Order ID. |
| `collector_app_id` | Subscriber ID of the app that collected the payment. |
| `receiver_app_id` | Subscriber ID of the app that receives the settlement. |
| `state` | Order state (for example `Completed`). |
| `provider.name` | Provider `name` and `code`. |
| `payment.params.amount` / `currency` | Order payment amount. |
| `payment.collected_by` | Who collected the payment (`BAP` or `BPP`). |
| `payment["@ondc/org/buyer_app_finder_fee_type"]` / `..._amount` | Buyer app finder fee type and amount. |
| `payment["@ondc/org/settlement_basis"]` / `settlement_window` | Basis and window agreed for settlement. |
| `payment["@ondc/org/settlement_details"][]` | One entry per payment made: `settlement_counterparty`, `settlement_amount`, `settlement_type`, `settlement_bank_account_no`, `settlement_ifsc_code`, `settlement_status`, `settlement_reference` (UTR), `settlement_timestamp`. |
| `deduction_by_collector` | Amount the collector deducted before settling (`currency`, `value`). |
| `payerdetails` | Payer name, account number and bank code. |
| `settlement_reason_code` | Reason code for the settlement. |
| `transaction_id` | Transaction ID of the order. |
| `settlement_id` / `settlement_reference_no` | Settlement identifiers. |
| `recon_status` / `order_recon_status` | Reconciliation status of the order. |
| `created_at` / `updated_at` | Timestamps. |

## Amount check used by the flows and the report

- Paid in full: the sum of `settlement_amount` plus `deduction_by_collector` equals `payment.params.amount`.
- Payment not received: `settlement_amount` equals the counterparty difference amount.
- Underpaid or overpaid: the settled amount differs from the expected amount, and the difference matches the lesser or higher value.
