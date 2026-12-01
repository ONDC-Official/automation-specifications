# Discovery Flow Incremental Catalog Pull — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Discovery_Flow_incremental_catalog_pull.yaml`, in that flow's own step order, each
followed by its Mermaid `sequenceDiagram` showing the whole flow with that step's message highlighted.

## search_1

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (full catalog)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (full catalog)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc start_time, end_time)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items changed in window)
```

## on_search1

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (full catalog)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (full catalog)
  end
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc start_time, end_time)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items changed in window)
```

## search_inc_pull

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (full catalog)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (full catalog)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc start_time, end_time)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items changed in window)
```

## on_search_inc_pull

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (full catalog)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (full catalog)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc start_time, end_time)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items changed in window)
  end
```
