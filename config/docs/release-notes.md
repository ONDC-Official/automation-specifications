# ONDC:NTS10 2.1.0 — Release Notes

- RSF 2.1.0: `recon` and `on_recon` with two flows (RECON and ERROR (on_recon)). Replaces the RSF 1.0 `receiver_recon` / `on_receiver_recon` APIs.
- Settlements in `recon` / `on_recon`: settlement `status` is replaced by `receiver_status` (recon) and `collector_status` + `receiver_status` (on_recon); settlement `type` is removed; `remarks` (short_desc, long_desc) and `adjustment_amount[]` (ref_id, ref_type ORDER / SETTLEMENT / PENALTY, currency, value) are added. `adjustment_amount[].diff_value` is sent only in on_recon, only while recon_accord is false, and never for a SETTLED settlement. All RECON flows updated accordingly.
