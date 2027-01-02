---
name: issue
description: Record a bug, or a feature with its tasks, as GitHub issues.
disable-model-invocation: true
---

Turn what was discussed into GitHub issues that say what the result must be, not how to build it.

Use the conversation as the source.
If it leaves a gap that changes the result, ask before drafting.

An issue that looks researched is trusted, and whoever implements it builds on every line.
So write only what the user confirmed or you observed.
An invented cause or requirement is worse than a missing one.

## Choose what to create

| Situation                    | Issues                                   | Template                                      | Type                      |
| ---------------------------- | ---------------------------------------- | --------------------------------------------- | ------------------------- |
| Something is broken          | One bug, fixed by one PR                 | `bug_report.md`                               | `Bug Report`              |
| A change that fits in one PR | One task                                 | `task_specification.md`                       | `Task`                    |
| A change that needs more PRs | One feature with tasks as its sub-issues | `feature_request.md`, `task_specification.md` | `Feature Request`, `Task` |

One task is one PR.
Each task delivers something the user can see or check on its own, so split by behavior, not by layer: "The user can reorder layers", not "Add the Rust part".

Before drafting, search the existing issues, closed ones included.
If one already covers the topic, suggest updating it, adding tasks under it, or linking to it.

## Write

Read the template from `.github/ISSUE_TEMPLATE/` and keep its headings in order.
Remove its HTML comments, and write `_None._` under a heading with nothing to say.

- Write in English, whatever language the discussion was in.
- Use the terms from the glossaries that `GLOSSARY-MAP.md` lists.
- Describe behavior from the user's point of view.
- Leave out file paths, function names, code, and the intended design.
  They go stale, and `/implement` finds them again with the current code at hand.
- Put decisions that rule something out under "Additional Context", with the reason.

**Titles** are in sentence case with no type prefix:

- A bug names the symptom ("PDF export fails for patterns with special symbols").
- A task starts with a verb ("Make side panels collapsible").
- A feature names the capability ("Advanced template editor for PDF Export").

### Acceptance criteria

Each criterion is one short sentence about a result someone can observe and check.

Good:

- The user can see the preview of the future export.
- The default template is the current internal template.
- Custom templates are saved as part of the pattern projects.

Bad:

- The preview works well. (can't be checked)
- Add a `template` field to `PatternPdf`. (an implementation step)
- The code is covered by tests. (true for every task)

Include the edge cases that were discussed, such as an empty state or a disabled control.
More than eight criteria usually means two tasks, so suggest a split.

### Bugs

Write steps that start from opening the app.
Say whether you reproduced the bug.
Include a cause only when you confirmed it by running something, and say how.

## Draft

Write the drafts to `.agents/scratch/<topic>/`, which Git ignores, with one file per issue.
Name each file `NN. Verbatim issue title.md`, with the feature as `00` and its tasks from `01`.
The user reads, comments on, and edits these files directly, so keep the text there and not in the chat.

The file name holds the title, so the frontmatter holds only the rest, and the issue body goes below it:

```md
---
type: Task
parent: 00
---

**Description:**
```

`parent` is the number of a draft in the same folder or of an issue on GitHub.
Add `blocked-by` in the same way when a task can't start before another one is merged.

In the chat, link the files and list what you were unsure about, in the language of the conversation.
Then wait for the user's approval.

Apply corrections to the files.
Read a file again before you change it, because the user may have edited it.

## Create

Read the approved files once more, then create the issues from them, the feature first.
`sed` removes the frontmatter:

```bash
sed '1,/^---$/d' '<draft>' | gh issue create --type "Feature Request" --title '<title>' --body-file -
sed '1,/^---$/d' '<draft>' | gh issue create --type "Task" --parent <feature-number> --assignee @me --title '<title>' --body-file -
```

- Assign bugs and tasks to the user, and nobody else to anything.
- Add `--blocked-by <number>` for each blocking task.
- Add `--attach <file>` for an image or a video.
  `gh` rejects other file types, so ask the user to add a pattern or a log on the issue page.
- If `--type` or `--parent` is rejected, create the issue without it and tell the user what to set by hand.

Delete the drafts of the issues you created, so that GitHub holds the only copy.
Finish with the links, and name the task to start with.

## Update an existing issue

Read it with its comments first.
Keep the reporter's own words.
Draft the new text in a file as above, and edit the issue after the approval.
