# Order to Confirm to Fulfillment with Offers (COD) — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Order_to_confirm_to_fulfillment_with_offers__cod_.yaml`, in that flow's own step order, each
followed by its Mermaid `sequenceDiagram` showing the whole flow with that step's message highlighted.

## search

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_search

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  end
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## select

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_select

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  end
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## init

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_init

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  end
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## confirm

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_confirm

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_status_accepted

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_status_packed

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_status_agent_assigned

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_status_picked

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  end
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## track

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_track

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_status_out_for_delivery

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
```

## on_status_order_delivered

```mermaid
sequenceDiagram
  participant Buyer App (BAP)
  participant Seller App (BPP)
  Buyer App (BAP)->>Seller App (BPP): /search (catalog with offers)
  Seller App (BPP)-->>Buyer App (BAP): /on_search (items, schemes and offers)
  Buyer App (BAP)->>Seller App (BPP): /select (items, provider, offers, delivery location)
  Seller App (BPP)-->>Buyer App (BAP): /on_select (quote, offers applied, TAT)
  Buyer App (BAP)->>Seller App (BPP): /init (billing, delivery address, tax details)
  Seller App (BPP)-->>Buyer App (BAP): /on_init (final quote, payment and credit terms)
  Buyer App (BAP)->>Seller App (BPP): /confirm (ON-FULFILLMENT, NOT-PAID)
  Seller App (BPP)-->>Buyer App (BAP): /on_confirm (order Created, fulfillment Pending)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, payment PAID
  end
```
