# Settlement Order Mismatch Seller Initiated — Sequence Diagrams

This is an internal data file for the "Sequence Diagram" tab. The frontend filters it out of the other tabs and looks up the section by `action_id`. One `## <action_id>` heading per step of `Settlement_Order_Mismatch_Seller_Initiated.yaml`, in that flow's own step order, each followed by its Mermaid `sequenceDiagram`.

Reconciliation calls go directly between the two parties. There is no gateway or registry step.

## recon_1

```mermaid
sequenceDiagram
    title Settlement Order Mismatch Seller Initiated — recon_1
    participant C as BPP (Collector)
    participant R as BAP (Receiver)
    rect rgb(191, 223, 255)
        C->>R: /recon
        R-->>C: ACK
    end
    R->>C: /on_recon (error 70030)
    C-->>R: ACK
```

## on_recon_1

```mermaid
sequenceDiagram
    title Settlement Order Mismatch Seller Initiated — on_recon_1
    participant C as BPP (Collector)
    participant R as BAP (Receiver)
    C->>R: /recon
    R-->>C: ACK
    rect rgb(191, 223, 255)
        R->>C: /on_recon (error 70030)
        C-->>R: ACK
    end
```
