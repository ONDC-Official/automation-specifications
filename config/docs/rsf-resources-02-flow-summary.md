# Flow Summary

| Flow | Collector | Receiver | Steps |
| :--- | :--- | :--- | :--- |
| `Settlement_Paid_In_Full` | BAP | BPP | `receiver_recon_1` → `on_receiver_recon_1` |
| `Settlement_Underpaid_Or_Overpaid` | BAP | BPP | `receiver_recon_1` → `on_receiver_recon_1` → `receiver_recon_2` → `on_receiver_recon_2` |
| `Settlement_Payment_Not_Received` | BAP | BPP | `on_receiver_recon_1` → `receiver_recon_1` → `on_receiver_recon_2` |
| `Settlement_Paid_In_Full_Reverse` | BPP | BAP | `receiver_recon_1` → `on_receiver_recon_1` |
| `Settlement_Underpaid_Or_Overpaid_Reverse` | BPP | BAP | `receiver_recon_1` → `on_receiver_recon_1` → `receiver_recon_2` → `on_receiver_recon_2` |
| `Settlement_Payment_Not_Received_Reverse` | BPP | BAP | `on_receiver_recon_1` → `receiver_recon_1` → `on_receiver_recon_2` |

## Optional inputs

- `collector_app_id` and `receiver_app_id` on the first step of every flow. When empty they are taken from the context.
- `bap_id` and `bpp_id` on the reverse flows.
