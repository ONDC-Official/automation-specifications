### Change Logs: NTS10-1.0.0 API specs

| Version | NTS10_1.0.0_TODO |
| :--- | :--- |

##### RSF:

****Initial release (TODO: add the release date)****
- Added `receiver_recon` (collector → receiver) with the order book and settlement details.
- Added `on_receiver_recon` (receiver → collector) for confirmation or deviations. It is optional, and orders not responded to are deemed settled.
- Added flows:
  - `Settlement_Paid_In_Full`
  - `Settlement_Underpaid_Or_Overpaid`
  - `Settlement_Payment_Not_Received`
- Added the reverse flows (collector as BPP, receiver as BAP):
  - `Settlement_Paid_In_Full_Reverse`
  - `Settlement_Underpaid_Or_Overpaid_Reverse`
  - `Settlement_Payment_Not_Received_Reverse`
