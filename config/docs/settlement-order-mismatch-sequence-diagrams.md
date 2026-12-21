# Settlement Order Mismatch — Sequence Diagrams

This is an internal data file for the "Sequence Diagram" tab. The frontend filters it out of the other tabs and looks up the section by `action_id`. One `## <action_id>` heading per step of `Settlement_Order_Mismatch.yaml`, in that flow's own step order, each followed by its Mermaid `sequenceDiagram`.

Reconciliation calls go directly between the two parties. There is no gateway or registry step.

## recon_1

```mermaid
sequenceDiagram
    title Settlement Order Mismatch — recon_1
    participant C as BAP (Collector)
    participant R as BPP (Receiver)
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
    title Settlement Order Mismatch — on_recon_1
    participant C as BAP (Collector)
    participant R as BPP (Receiver)
    C->>R: /recon
    R-->>C: ACK
    rect rgb(191, 223, 255)
        R->>C: /on_recon (error 70030)
        C-->>R: ACK
    end
```
