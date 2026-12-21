# Buyer Side Order Cancellation — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Buyer_Side_Order_Cancellation.yaml`, in that flow's own step order, each
followed by its Mermaid `sequenceDiagram` showing the whole flow with that step's message highlighted.

## select

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (payment PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Buyer App (BAP)->>Seller App (BPP): /cancel (order ID, reason code 002)
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (order Cancelled)
```

## on_select

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  end
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (payment PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Buyer App (BAP)->>Seller App (BPP): /cancel (order ID, reason code 002)
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (order Cancelled)
```

## init

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (payment PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Buyer App (BAP)->>Seller App (BPP): /cancel (order ID, reason code 002)
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (order Cancelled)
```

## on_init

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  end
  Buyer App (BAP)->>Seller App (BPP): /confirm (payment PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Buyer App (BAP)->>Seller App (BPP): /cancel (order ID, reason code 002)
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (order Cancelled)
```

## confirm

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /confirm (payment PAID)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Buyer App (BAP)->>Seller App (BPP): /cancel (order ID, reason code 002)
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (order Cancelled)
```

## on_confirm

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (payment PAID)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  end
  Buyer App (BAP)->>Seller App (BPP): /cancel (order ID, reason code 002)
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (order Cancelled)
```

## cancel

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (payment PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /cancel (order ID, reason code 002)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (order Cancelled)
```

## on_cancel

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (payment PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Buyer App (BAP)->>Seller App (BPP): /cancel (order ID, reason code 002)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (order Cancelled)
  end
```
