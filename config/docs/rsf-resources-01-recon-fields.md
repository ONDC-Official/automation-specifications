# Recon Fields

Fields carried in `message.orders[]` of `recon` and `on_recon`, as used by the NTS10 2.1.0 flows.

| Field | Description |
| :--- | :--- |
| `id` | Order ID. |
| `status` | Order status (for example `COMPLETED`). |
| `quote.price` | Order total (`currency`, `value`). |
| `quote.breakup[]` | Quote lines, each with `title`, `@ondc/org/title_type`, `@ondc/org/item_id`, `@ondc/org/item_quantity` and `price`. |
| `quote.ttl` | Quote validity. |
| `settlements[].id` | Settlement ID. |
| `settlements[].counterparty_id` | Subscriber ID of the other party. It follows the context. |
| `settlements[].payment_id` | Payment this settlement belongs to. |
| `settlements[].receiver_status` | Receiver's view of the settlement status (for example `PENDING`, `SETTLED`). |
| `settlements[].collector_status` | Collector's view of the status. Sent in `on_recon`. |
| `settlements[].remarks` | `short_desc` and `long_desc`. |
| `settlements[].amount` | Settlement amount. |
| `settlements[].commission` / `withholding_amount` / `tcs` / `tds` | Deductions, each with `currency` and `value`. |
| `settlements[].adjustment_amount[]` | `ref_id`, `ref_type` (ORDER, SETTLEMENT or PENALTY), `currency`, `value`. In `on_recon` it also carries `diff_value` while `recon_accord` is false (not for a SETTLED settlement). |
| `settlements[].updated_at` | Last update time. |
| `recon_accord` | Sent in `on_recon`. True when the receiver agrees. |
