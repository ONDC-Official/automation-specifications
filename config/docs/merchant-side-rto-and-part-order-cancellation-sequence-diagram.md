# Merchant Side RTO and Part Order Cancellation Flow — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Merchant_Side_RTO_and_Part_Order_Cancellation_Flow.yaml`, in that flow's own step order, each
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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
```

## on_update_part_cancel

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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  end
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
```

## update_settlement_trail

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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
```

## on_status_packed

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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
```

## on_status_agent_assigned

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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
```

## on_status_picked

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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
```

## on_status_out_for_delivery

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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
```

## on_cancel_rto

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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
```

## on_status_rto_delivered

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
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): part-cancel unavailable items
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_cancel (unsolicited): RTO-Initiated, reason code 013
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): RTO-Delivered
  end
```
