# Glossary Format

## `GLOSSARY.md`

```md
# {Context Name}

{One or two sentence description of what this context is and why it exists.}

## Language

**Order**:
{A one or two sentence description of the term}
_Avoid_: Purchase, transaction

**Invoice**:
A request for payment for an **Order**, sent to its **Customer** after delivery.
_Avoid_: Bill, payment request

**Customer**:
A person or organization that places an **Order**.
_Avoid_: Client, buyer, account
```

## Rules

- **Be opinionated.**
  When multiple words exist for the same concept, pick the best one and list the others under `_Avoid_`.
  If there are none, omit `_Avoid_`.
- **Keep definitions tight.**
  One or two sentences max.
  Define what it IS, not what it does.
- **Bold other glossary terms inside a definition.**
  When a definition mentions another term, write it as `**Order**`, and let the sentence around it say how the two relate.
- **Only include terms specific to this project's context.**
  General programming concepts (timeouts, error types, utility patterns) don't belong even if the project uses them extensively.
  Before adding a term, ask: is this a concept unique to this context, or a general programming concept?
  Only the former belongs.
- **Group terms under subheadings** when natural clusters emerge.
  If all terms belong to a single cohesive area, a flat list is fine.

## `GLOSSARY-MAP.md`

The map at the repo root lists the contexts, where they live, and how they relate to each other:

```md
# Glossary Map

## Contexts

- [Ordering](./src/ordering/GLOSSARY.md) --- receives and tracks customer orders.
- [Billing](./src/billing/GLOSSARY.md) --- generates invoices and processes payments.

## Relationships

- **Ordering -> Billing**: Ordering emits `OrderPlaced` events; Billing consumes them to generate invoices.
- **Ordering <-> Billing**: shared types for `CustomerId` and `Money`.
```
