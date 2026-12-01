# Retailer Mapping — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Retailer_Mapping.yaml`, in that flow's own step order, each
followed by its Mermaid `sequenceDiagram` showing the whole flow with that step's message highlighted.

## search-0

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway, bap_features)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer_mapping_required, distributors)
  Buyer App (BAP)->>Seller App (BPP): /search (retailer_mapping lookup)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer to provider_id mappings)
  Buyer App (BAP)->>Seller App (BPP): /search (provider-targeted, retailer identification)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (credit limit, POC, offers, scheme progress)
```

## on_search-0

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway, bap_features)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer_mapping_required, distributors)
  end
  Buyer App (BAP)->>Seller App (BPP): /search (retailer_mapping lookup)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer to provider_id mappings)
  Buyer App (BAP)->>Seller App (BPP): /search (provider-targeted, retailer identification)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (credit limit, POC, offers, scheme progress)
```

## search-1

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway, bap_features)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer_mapping_required, distributors)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (retailer_mapping lookup)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer to provider_id mappings)
  Buyer App (BAP)->>Seller App (BPP): /search (provider-targeted, retailer identification)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (credit limit, POC, offers, scheme progress)
```

## on_search-1

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway, bap_features)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer_mapping_required, distributors)
  Buyer App (BAP)->>Seller App (BPP): /search (retailer_mapping lookup)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer to provider_id mappings)
  end
  Buyer App (BAP)->>Seller App (BPP): /search (provider-targeted, retailer identification)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (credit limit, POC, offers, scheme progress)
```

## search-2

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway, bap_features)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer_mapping_required, distributors)
  Buyer App (BAP)->>Seller App (BPP): /search (retailer_mapping lookup)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer to provider_id mappings)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (provider-targeted, retailer identification)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (credit limit, POC, offers, scheme progress)
```

## on_search-2

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (broadcast via Gateway, bap_features)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer_mapping_required, distributors)
  Buyer App (BAP)->>Seller App (BPP): /search (retailer_mapping lookup)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (retailer to provider_id mappings)
  Buyer App (BAP)->>Seller App (BPP): /search (provider-targeted, retailer identification)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (credit limit, POC, offers, scheme progress)
  end
```
