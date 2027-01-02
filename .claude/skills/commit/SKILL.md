---
name: commit
description: Use to commit changes once the work is finished and the user has confirmed it.
---

The commit message is a plain one-sentence title about the main task, with no trailers, including `Co-Authored-By`.

- **Never use semantic commit types** such as `feat:`, `fix:`, or `chore(ui):`.
- Start with an imperative verb, so the title alone tells what kind of change it is.
- Wrap code identifiers in backticks, and UI texts and terms in double quotes.

Examples:

- 'Add Typst format toolbar'
- 'Add asset management to the PDF Export modal'
- 'Update dependencies'
- 'Replace "stitches per inch" with "count"'
- 'Replace custom utilities with `vueuse`/`es-toolkit`'

Most commits have no extended description.
Add one only for changes the main task would be complete without, such as a small fix made along the way.
List them as bullet points, each written like a title, and keep them out of the title.

Whatever the user set out to do is the main task, even if it is two things. What that task needed (tests, stories, translations, docs, refactors) is part of it and is listed nowhere.
The extended description never explains or itemizes the main change.

If a side change is big enough that someone would look for it in `git log --oneline`, suggest committing it separately.

Example:

```md
Rework and design the `InputDimensions` component

- Fix pattern size limits in image import
```
