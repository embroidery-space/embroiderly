# Code comments

The default is no comment. Good code with clear names carries most of its meaning on its own; a comment earns its place only when it tells a reader something the code cannot.

## The gate: one question

Before writing a comment, answer:

> **What does this tell a future reader that the code itself doesn't?**

If the answer is "it restates what the code does", delete it. Rename the variable or extract a function instead.

A comment worth keeping answers a _why_ the code can't:

- ✅ `// AppArmor on Ubuntu 23.10+ blocks the sandbox of a downloaded Chrome, so Chrome can't start on CI.`
- ✅ `// The region stays open while it's empty, because screen readers only announce changes in a live region that already exists.`
- ✅ `// The content is rendered before the popover shows, so that the popover is positioned with its final size.`

## Delete these

### Narration that restates the code

- ❌ `# increment the counter` above `counter += 1`
- ❌ `// loop over users` above `for user of users`
- ❌ `# return the result` above `return result`

If a block needs narration to be followed, the fix is smaller functions and better names, not a comment.

### Change history and chat context

Never record how the code got here. That belongs in the commit message and PR description, where it's attached to the diff and searchable. In the source it's noise that goes stale immediately.

- ❌ `# previously used a set here, switched to a list for ordering`
- ❌ `// per PR #1234` / `# as discussed` / `# changed because the old way broke`
- ❌ `# AI: generated this helper` / `// agent: refactored`
- ❌ `# TODO(2024-01): remove after migration` left in long after the migration

### Perishable measurements and current-state stamps

Measured timings, counts, and rates rot silently: nothing forces them to update, and a rotted number misleads the next person sizing a timeout or shard count. The same goes for "currently" / "today" hedges, because the sentence states the same fact without them. State the durable relationship the number stood for.

- ❌ `# skip the ~20 min build` when the durable fact is that the build is expensive
- ❌ `# ci-backend runs ~28m, so 60m ≈ one red result` instead of "sized past a full run of the slowest workflow"
- ❌ `# no story currently opts into webkit snapshots` where dropping "currently" states the same fact
- ❌ `# ~20 minutes in June, past 25 by July` because trend narration is change history

Numbers that stay:

- A dated snapshot: `# as of August 2024, Homebrew ships 4.13.2` (the date makes staleness visible)
- A restated adjacent code literal: `# runs that took >5 min (300 seconds)` beside the `300` (it updates with the code)
- A platform constant: `# GitHub's comment size limit (~64KB)`
- A target or budget: `# Target: ~15 min per shard` (policy, not measurement)
- Cited evidence: `# 30% peak memory observed on 16-core runs (#46853)` (the link dates it)

### Commented-out code

Delete it; the version history has it if it's needed again. Commented-out code is ambiguous to the next reader, who can't tell whether it's a note, a rollback plan, or an accident.

### Redundant docstrings and type restatements

- ❌ A doc comment that repeats the function name in prose: `/// Gets the layer by index.` on `get_layer_by_index`
- ❌ `@param {string} name` on an already-typed parameter
- ❌ A doc comment on a test, because the test name says it

## Keep these

- A **why** that isn't obvious from the code: a workaround, a performance trade-off, a spec quirk, an ordering constraint.
- A **warning** about a consequence that lives elsewhere: "changing this breaks the cache key", "callers rely on this being sorted".
- A **pointer** to context a reader can't reconstruct from the repo: a link to the spec, ticket, or the reason a surprising value was chosen.

## Style

Write comments the way you'd write technical documentation: explicit and precise. State the reasoning so the reader does not have to infer it. Length is not a target in either direction: don't clip a comment to look terse, and don't pad it to look thorough. Say what needs saying and stop.

- **Be explicit and technical.** State the cause and effect. Name the actual conditions, values, and consequences. A reader should not have to reconstruct your reasoning from a hint.
- **Use mostly ASD-STE100 Simplified Technical English.** Use active voice, simple tenses, one idea per sentence, and consistent terms.
- **Let length follow the content.** One line is fine when one line covers it; use more when the reasoning needs more. Neither brevity nor length is the goal.
- **No em-dash.** The tell to avoid is the clipped two-part phrase joined by a dash, like `# do the thing — it's faster`. Use a real connective instead ("because", "so that", "which means", "to avoid").
- **Explain why, not what.** The what is in the code; the why usually is not.
- **Preserve existing comments when moving or refactoring code**, unless the change makes them wrong. Don't drop an existing why just because you're relocating the function.
- **Match the surrounding density.** Don't add a comment to every line of a file that had none; don't strip a well-commented module bare.

The fix for the em-dash is the connective, not more words. A short comment is fine once the dash is gone:

- ❌ `// batch here — avoids redraws`
- ✅ `// batch here to avoid a redraw for every stitch`

## When you're tempted to comment

Try, in order: (1) a better name, (2) a smaller function, (3) a type. Reach for a comment only when none of those can carry the meaning.
