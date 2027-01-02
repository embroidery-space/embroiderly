# Debugging

Every line of a fix must follow from something you observed.

## 1. Reproduce

Get the bug to happen before you form a theory.
The best reproduction is one command that fails because of this bug and passes once it is fixed: a test, a script, or a file run through the parser.
When only the interface shows it, write down the exact steps and use the `run-app` skill.

Check that you see the symptom from the report, not another failure nearby.
Then reduce the input until everything left is needed for the failure.

If you can't reproduce it, say what you tried and ask for the missing piece: the pattern file, the logs, the version, or a screen recording.
Don't fix a guess.

## 2. Find the cause

Write down a hypothesis together with what you will see if it is true.
Then look: log the real value, step through the code, or compare with an input that works.
Choose the check that rules out the most.
`git log` on the affected lines often shows when and why the behavior changed.

The cause is the first place where the system did something wrong, which is often far from where the error appeared.

Example: PDF export failed in browsers other than Chrome and Edge, while writing the file.
Those browsers use a polyfill for file handles, and its handle broke when it was sent to the worker.
A special case for those browsers would have hidden that.
The fix was to stop sending the handle: the worker returns the bytes, and the app writes them.

Ask whether the state that triggered the failure is legitimate:

- **Legitimate:** handle it where the code broke.
- **Should never exist:** find what created it.
  A check, a default value, or a swallowed error at the point of failure only hides the bug.

### When two fixes have failed

Stop fixing.
Both fixes probably share a wrong assumption.
Write the assumption down in one sentence, and test it directly before you try anything else.

## 3. Fix

1. Turn the reproduction into a failing test, if a test at a sensible level can show the bug.
   See the `testing` skill.
2. Make the smallest change that removes the cause.
3. Run the original reproduction again, not only the test.
4. Look for the same mistake elsewhere.
   Fix it here if it causes the same bug, and report it otherwise.
5. Undo every attempt that didn't turn out to be the fix, and remove the temporary logs.

Tell the user the cause, the evidence for it, and how the fix was checked.
