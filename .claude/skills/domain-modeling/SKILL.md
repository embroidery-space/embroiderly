---
name: domain-modeling
description: >
  Build and sharpen a project's domain model.
  Use proactively, without being asked, when planning or designing a feature, naming a domain concept, or discussing how domain behaviour works.
  Also use when a term is new, vague, or conflicts with the glossary, and when editing a GLOSSARY.md or GLOSSARY-MAP.md.
user-invocable: false
---

# Domain Modeling

Actively build and sharpen the project's domain model as you design.
This is the _active_ discipline: challenging terms, inventing edge-case scenarios, and writing the glossary down the moment it crystallises.

## During the session

### Challenge against the glossary

When the user uses a term that conflicts with the existing language in a glossary, call it out immediately.
"Your glossary defines 'cancellation' as X, but you seem to mean Y. Which is it?"

### Sharpen fuzzy language

When the user uses vague or overloaded terms, propose a precise canonical term.
"You're saying 'account': do you mean the Customer or the User? Those are different things."

### Qualify generic nouns

When a generic noun (action, event, status, type) would mean two things in one context, **qualify** it with the concept that owns it: **Message Action**, not **Action**.
Across contexts, leave it bare: the context already **qualifies** it.

### Discuss concrete scenarios

When domain relationships are being discussed, stress-test them with specific scenarios.
Invent scenarios that probe edge cases and force the user to be precise about the boundaries between concepts.

### Cross-reference with code

When the user states how something works, check whether the code agrees.
If you find a contradiction, surface it: "Your code cancels entire Orders, but you just said partial cancellation is possible. Which is right?"

### Update the glossary inline

When a term is resolved, update the context's `GLOSSARY.md` right there.
Don't batch these up: capture them as they happen.
Use the format in [glossary-format.md](./references/glossary-format.md).
If it's unclear which context a term belongs to, ask.

Create a context's `GLOSSARY.md` lazily: only when its first term is resolved, and add it to the map at the same time.
Never create empty placeholder files.

`GLOSSARY.md` should be totally devoid of implementation details.
Do not treat `GLOSSARY.md` as a spec, a scratch pad, or a repository for implementation decisions.
It is a glossary and nothing else.
