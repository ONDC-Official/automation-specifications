# Order to Confirm to Fulfillment (Prepaid) with IGM 1.0.0 — Sequence Diagrams

Internal data file consumed by the Developer Guide's "Sequence Diagram" tab (API Walkthrough).
Not meant to be shown as its own docs page — the frontend filters this slug out of the Use Case
Brief / Additional Resources / Changelog tab lists and instead looks up the section matching the
selected API call's `action_id` (the `##` heading below) to render that step's diagram.

One `## <action_id>` heading per step of `Order_to_confirm_to_fulfillment__Prepaid_with_igm_1.0.0.yaml`, in that flow's own step order, each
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
```

## track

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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
```

## on_track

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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  end
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
```

## issue_open_100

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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
```

## on_issue_processing_100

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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  end
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
```

## on_issue_resolved_100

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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  rect rgb(191, 223, 255)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  end
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
```

## issue_close_100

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
  Buyer App (BAP)->>Seller App (BPP): /track (order ID)
  Seller App (BPP)-->>Buyer App (BAP): /on_track (tracking details)
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Out-for-delivery
  Seller App (BPP)-->>Buyer App (BAP): /on_status (unsolicited): Order-delivered, order Completed
  Buyer App (BAP)->>Seller App (BPP): /issue (OPEN: category ITEM, ITM04)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue (issue acknowledged, PROCESSING)
  Seller App (BPP)-->>Buyer App (BAP): /on_issue_status (unsolicited): resolution provided
  rect rgb(191, 223, 255)
  Buyer App (BAP)->>Seller App (BPP): /issue (CLOSED)
  end
```
