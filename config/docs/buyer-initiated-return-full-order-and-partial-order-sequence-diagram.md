# Buyer Initiated Return (Full Order and Partial Order) — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Buyer_Initiated_Return__Full_Order_and_Partial_Order_.yaml`, in that flow's own step order, each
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
```

## on_status_accepted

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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
```

## on_status_order_delivered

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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  end
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
```

## update_return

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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
```

## on_update_return_init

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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
```

## on_update_return_approved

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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
```

## on_update_return_picked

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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  end
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
```

## on_update_settlement_trail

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
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): order Accepted
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Packed
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Agent-assigned
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-picked-up
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /update (return: items, quantity, reason)
  Seller App (BPP)-->>Buyer App (BAP): /on_update: Return_Initiated
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Approved
  Seller App (BPP)-->>Buyer App (BAP): /on_update (unsolicited): Return_Picked
  Buyer App (BAP)->>Seller App (BPP): /update (payment: refund settlement)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_update (refund settlement acknowledged)
  end
```
