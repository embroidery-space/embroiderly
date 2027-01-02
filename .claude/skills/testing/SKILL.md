---
name: testing
description: >
  Decide what to test and at which level, and write tests worth keeping.
  Use whenever you write, change, fix, review, or delete a test in the app or the Rust crates, add a regression test for a bug, or decide whether a change needs a test at all.
user-invocable: false
---

A test is a claim about what users of the code can observe: a returned value, an error, a visible element, an emitted event, a written file.

## Is the test worth keeping?

Imagine two edits to the code:

- **You break the behavior.**
  If the test still passes, it proves nothing.
- **You rewrite the internals and keep the behavior.**
  If the test fails, it is tied to the implementation.

Keep a test that catches the first edit and survives the second.
Rewrite or delete the others.

Skip a test for code without logic, for what the type checker already guarantees, and for the behavior of a library.

## References

- `./references/rust.md` - Load when you test the crates or the Wasm modules.
- `./references/app.md` - Load when you test the app.
- `../embroiderly-ui/references/testing.md` - Load when you test the UI Kit.

## Choose the level

Use the lowest level that can show the behavior, because it is faster and its failure points closer to the cause:

- **Unit test** for logic.
- **Component test** for what a component shows and emits.
- **End-to-end test** only for a flow that crosses the whole app.

Test a behavior at one level.
The same check at two levels costs twice and finds nothing new.

## Write it

- Name the test after the behavior: "remove button is disabled with a single layer".
- Take the expected value from the requirement, a known file, or a calculation by hand.
  An expected value computed the way the code computes it can never disagree with the code.
- Assert the specific result, not only that something exists or was called.
- Cover the boundaries that matter: empty, one, the last item, invalid input.
  Pair "this is refused" with a case where it is accepted.
- Mock only what crosses the boundary of the code under test, and return what the real thing would return.
- Add one test at a time next to the code it covers.
  A batch written in advance tests what you imagined, not what you built.

## When a test fails

Find out which side is wrong before you edit either one.
Change the expectation only when the required behavior changed, and say so to the user.
Never loosen an assertion, skip a test, or update a snapshot just to get a green run.

After writing a test, run it and check that it appears in the output.
A file that the configuration doesn't match is ignored silently.
