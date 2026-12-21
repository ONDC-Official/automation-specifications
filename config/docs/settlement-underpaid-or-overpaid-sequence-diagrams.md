# Settlement Underpaid Or Overpaid — Sequence Diagrams

This is an internal data file for the "Sequence Diagram" tab. The frontend filters it out of the other tabs and looks up the section by `action_id`. One `## <action_id>` heading per step of `Settlement_Underpaid_Or_Overpaid.yaml`, in that flow's own step order, each followed by its Mermaid `sequenceDiagram`.

Settlement calls go directly between the two parties. There is no gateway or registry step.

## receiver_recon_1

```mermaid
sequenceDiagram
    title Settlement Underpaid Or Overpaid — receiver_recon_1
    participant C as BAP (Collector)
    participant R as BPP (Receiver)
    rect rgb(191, 223, 255)
        C->>R: /receiver_recon
        R-->>C: ACK
    end
    R->>C: /on_receiver_recon
    C-->>R: ACK
    C->>R: /receiver_recon
    R-->>C: ACK
    R->>C: /on_receiver_recon
    C-->>R: ACK
```

## on_receiver_recon_1

```mermaid
sequenceDiagram
    title Settlement Underpaid Or Overpaid — on_receiver_recon_1
    participant C as BAP (Collector)
    participant R as BPP (Receiver)
    C->>R: /receiver_recon
    R-->>C: ACK
    rect rgb(191, 223, 255)
        R->>C: /on_receiver_recon
        C-->>R: ACK
    end
    C->>R: /receiver_recon
    R-->>C: ACK
    R->>C: /on_receiver_recon
    C-->>R: ACK
```

## receiver_recon_2

```mermaid
sequenceDiagram
    title Settlement Underpaid Or Overpaid — receiver_recon_2
    participant C as BAP (Collector)
    participant R as BPP (Receiver)
    C->>R: /receiver_recon
    R-->>C: ACK
    R->>C: /on_receiver_recon
    C-->>R: ACK
    rect rgb(191, 223, 255)
        C->>R: /receiver_recon
        R-->>C: ACK
    end
    R->>C: /on_receiver_recon
    C-->>R: ACK
```

## on_receiver_recon_2

```mermaid
sequenceDiagram
    title Settlement Underpaid Or Overpaid — on_receiver_recon_2
    participant C as BAP (Collector)
    participant R as BPP (Receiver)
    C->>R: /receiver_recon
    R-->>C: ACK
    R->>C: /on_receiver_recon
    C-->>R: ACK
    C->>R: /receiver_recon
    R-->>C: ACK
    rect rgb(191, 223, 255)
        R->>C: /on_receiver_recon
        C-->>R: ACK
    end
```
