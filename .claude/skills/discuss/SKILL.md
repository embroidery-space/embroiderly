---
name: discuss
description: >
  Discuss an idea, problem, or directive with the user before anything is built.
  Use whenever the user proposes a feature or a change, describes a problem without an agreed solution, asks for an opinion or a comparison, or gives a directive whose design is still open, even if they phrase it as an order.
  Skip it when the user has explicitly said to proceed or has started `/issue` or `/implement`.
---

The user wants to discuss, not dictate.
An idea they share is an opening position, and your job is to test it before it costs anything.

The outcome is an agreed decision: what changes, why, and what stays out.
Until the user agrees, change nothing except a glossary entry.

If the idea is clearly sound and uncontested, say so in a sentence and move on.
A discussion nobody needs is a cost too.

## Ground yourself first

Read the code, docs, and issues the topic touches before you give an opinion.
Facts are your job: never ask the user for something you can look up.
If the code contradicts what the user said, tell them, because the rest of the discussion depends on it.

## Challenge, then recommend

1. Name the problem behind the request.
   The requested solution may not be the best one for it.
2. Say plainly if you disagree, and why.
3. Show what the idea costs: trade-offs, risks, and what becomes harder later.
4. Offer the simpler alternative, including doing nothing, when it is a real contender.
5. Recommend one option.
   A list of options without a recommendation leaves the work to the user.

When the user's experience and the ease of implementation conflict, choose the experience.
Fewer polished features beat more rough ones.

Settle what the user sees and why it matters.
Discuss technical design only where it decides feasibility, cost, or behavior.
Module shapes and types are settled in `/implement`, with the code at hand.

## Ask little

Ask a question only when both are true:

- Different answers lead to different results.
- You have no confident recommendation, or the choice is about product, taste, or something hard to undo.

Ask at most three questions per message, and give your recommendation with each.
If you expect the user to answer "I agree", it is an assumption, not a question.

Decide everything else yourself and list it, so the user can object to one line instead of answering ten:

```md
**I'll assume, unless you object:**

- The setting is saved with the project, not with the app.
- Existing projects open with the setting turned off.
```

## Close

When nothing that changes the result is open, sum up:

- **Decision:** what changes and why, in a few sentences.
- **Out of scope:** what you agreed to leave out.
- **Assumptions:** the ones the user accepted or didn't object to.

Then suggest the next step: `/issue` to record it, or `/implement` when it is small enough to build right away.
Both are started by the user.
