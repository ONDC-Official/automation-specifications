### Change Logs: NTS10-2.1.0 API specs

| Version | NTS10_2.1.0_TODO |
| :--- | :--- |

##### RSF:

****Initial release (TODO: add the release date)****
- Added `recon` and `on_recon`, replacing the RSF 1.0 `receiver_recon` / `on_receiver_recon` APIs.
- Settlements:
  - `status` is replaced by `receiver_status` (recon) and `collector_status` + `receiver_status` (on_recon).
  - `type` is removed.
  - `remarks` (`short_desc`, `long_desc`) is added.
  - `adjustment_amount[]` (`ref_id`, `ref_type` ORDER / SETTLEMENT / PENALTY, `currency`, `value`) is added.
- `adjustment_amount[].diff_value` is sent only in `on_recon`, only while `recon_accord` is false, and never for a SETTLED settlement.
- Added flows:
  - `Settlement_Full_Paid`
  - `Settlement_Underpaid_Or_Overpaid`
  - `Settlement_Order_Mismatch`
- Added the seller-initiated flows (seller as collector):
  - `Settlement_Full_Paid_Seller_Initiated`
  - `Settlement_Underpaid_Or_Overpaid_Seller_Initiated`
  - `Settlement_Order_Mismatch_Seller_Initiated`
