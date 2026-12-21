# Flow Summary

| Flow | Collector | Receiver | Steps |
| :--- | :--- | :--- | :--- |
| `Settlement_Full_Paid` | BAP | BPP | `recon_1` → `on_recon_1` |
| `Settlement_Underpaid_Or_Overpaid` | BAP | BPP | `recon_1` → `on_recon_1` → `recon_2` → `on_recon_2` |
| `Settlement_Order_Mismatch` | BAP | BPP | `recon_1` → `on_recon_1` (error 70030) |
| `Settlement_Full_Paid_Seller_Initiated` | BPP | BAP | `recon_1` → `on_recon_1` |
| `Settlement_Underpaid_Or_Overpaid_Seller_Initiated` | BPP | BAP | `recon_1` → `on_recon_1` → `recon_2` → `on_recon_2` |
| `Settlement_Order_Mismatch_Seller_Initiated` | BPP | BAP | `recon_1` → `on_recon_1` (error 70030) |

## Optional inputs

- `bap_id` and `bpp_id` on `recon_1` of every flow. When empty, the context values are used.
