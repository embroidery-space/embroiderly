# Rust tests

## Files

Unit tests live next to the source in `<source>.test.rs`, and the source file includes them:

```rust
#[cfg(test)]
#[path = "./palette.test.rs"]
mod tests;
```

Integration tests use only the public API of a crate and live in its `tests/` directory.
Shared sample files live in `testdata/`.

Group tests of one type or operation in nested modules when the file covers several.
Use `rstest` when the same check runs over several inputs.

## Editor actions

Test both directions of an action, because undo depends on them:

1. Call `perform`, then check the project and the returned events.
2. Call `revoke`, then check that the project is back in its original state, and check the events.

Check the event payloads, since the frontend updates itself from them.
Follow `crates/embroiderly-editor/src/actions/layers.test.rs`.
