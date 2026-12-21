# Discovery Flow Broadcast Search — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Discovery_flow_broadcast_search.yaml`, in that flow's own step order, each
followed by its Mermaid `sequenceDiagram` showing the whole flow with that step's message highlighted.

## search-0

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway: category, city, bap_features)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (providers, items, offers, retailer_info_required)
  Buyer App (BAP)->>Seller App (BPP): /search (P2P: specific provider)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (provider catalog)
```

## on_search

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway: category, city, bap_features)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (providers, items, offers, retailer_info_required)
  end
  Buyer App (BAP)->>Seller App (BPP): /search (P2P: specific provider)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (provider catalog)
```

## search-1

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway: category, city, bap_features)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (providers, items, offers, retailer_info_required)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (P2P: specific provider)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (provider catalog)
```

## on_search-1

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway: category, city, bap_features)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (providers, items, offers, retailer_info_required)
  Buyer App (BAP)->>Seller App (BPP): /search (P2P: specific provider)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (provider catalog)
  end
```
