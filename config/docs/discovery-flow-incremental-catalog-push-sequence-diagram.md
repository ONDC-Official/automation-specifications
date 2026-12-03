# Discovery Flow Incremental Catalog Push — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Discovery_Flow_incremental_catalog_push.yaml`, in that flow's own step order, each
followed by its Mermaid `sequenceDiagram` showing the whole flow with that step's message highlighted.

## search_inc

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: start)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): changed item price and availability
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store closed
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store reopened
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: stop)
```

## on_search_inc

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: start)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): changed item price and availability
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store closed
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store reopened
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: stop)
```

## on_search_inc_close

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: start)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): changed item price and availability
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store closed
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store reopened
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: stop)
```

## on_search_inc_open

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: start)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): changed item price and availability
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store closed
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store reopened
  end
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: stop)
```

## search_inc_stop

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: start)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): changed item price and availability
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store closed
  Seller App (BPP)-->>Buyer App (BAP): /on_search (unsolicited): store reopened
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog_inc mode: stop)
  end
```
