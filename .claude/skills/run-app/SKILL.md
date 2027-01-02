---
name: run-app
description: "Use whenever you need the running app: to check a change, reproduce a bug, or take a screenshot, or when the user asks to run or open the app."
---

## 1. Build the Wasm modules

The dev server doesn't compile Rust, so build first and start the app after that.

```bash
pnpm -r wasm:build-dev           # all three modules
pnpm -F <package> wasm:build-dev # one module
```

Build all of them when a `pkg/` directory is missing or you switched branches.
Otherwise, build only the modules whose Rust code changed, including the crates they depend on.
Skip the build when only TypeScript, Vue, or CSS changed.

## 2. Start the app

Start the `app` configuration from `.claude/launch.json` with the tools of the built-in browser.
Without these tools, run `pnpm app:dev` in the background.

The app is at <http://localhost:1420>, and the port is fixed.
If something already answers there, it is probably the user's own server, so use it and leave it running.

After you rebuild a Wasm module, reload the page.
If the old code still runs, restart the server.

## 3. Use the app in the browser

Use the browser built into Claude Desktop.
If its tools aren't available in the session, tell the user and ask which browser to use.

- The app may offer a tour and ask about telemetry.
  Decline both.
- To get a pattern, create one or open a demo from the "File" menu.
  The system file dialog is out of your reach, so ask the user when a check needs it.
- Read the page text and the accessibility tree for the interface.
  It is cheaper than a screenshot and more exact.
- Take a screenshot for the canvas and for visual details.
  The pattern is drawn with WebGL, so it isn't in the page structure.
- Look at the console for errors, even when the page looks right.

## 4. Clean up

Stop the server if you started it and nobody needs it anymore.
