# Settlement Paid In Full — Sequence Diagrams

This is an internal data file for the "Sequence Diagram" tab. The frontend filters it out of the other tabs and looks up the section by `action_id`. One `## <action_id>` heading per step of `Settlement_Paid_In_Full.yaml`, in that flow's own step order, each followed by its Mermaid `sequenceDiagram`.

Settlement calls go directly between the two parties. There is no gateway or registry step.

## receiver_recon_1

```mermaid
sequenceDiagram
    title Settlement Paid In Full — receiver_recon_1
    participant C as BAP (Collector)
    participant R as BPP (Receiver)
    rect rgb(191, 223, 255)
        C->>R: /receiver_recon
        R-->>C: ACK
    end
    R->>C: /on_receiver_recon
    C-->>R: ACK
```

## on_receiver_recon_1

```mermaid
sequenceDiagram
    title Settlement Paid In Full — on_receiver_recon_1
    participant C as BAP (Collector)
    participant R as BPP (Receiver)
    C->>R: /receiver_recon
    R-->>C: ACK
    rect rgb(191, 223, 255)
        R->>C: /on_receiver_recon
        C-->>R: ACK
    end
```
