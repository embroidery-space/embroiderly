# Design

Rules for shaping code before and while you write it.

When they pull in different directions:

- **For a bug,** make the smallest change that removes the cause.
- **For a feature,** find the right shape first, then the smallest change that reaches it.
- **When the right shape needs a large restructuring,** agree on it with the user before you start.

## Start from the data

Decide what the data looks like before you write logic.
With the right structure, most of the logic becomes obvious.

- Model the domain with the terms from its glossary.
- Make invalid states impossible to express.
  Use an enum or a discriminated union instead of several booleans that must agree.
- Replace a condition repeated in several files with one structure: a state machine, a lookup table, or a typed model.
- Give a value its own type when it can be confused with another value of the same primitive type, such as a palette index and a layer index.
- Handle every variant explicitly, so that adding one fails to compile until it is handled.
- Keep one source of truth, and derive the rest instead of syncing it.

Keep plain code when the shape is already clear and local.
A structure earns its place by removing branches or invalid states.

Rust domain types and their TypeScript counterparts describe the same bytes.
Borsh has no field names, so a different field order or type gives wrong data instead of an error.
Change both sides together, and check that a value survives the trip.

## Fit the new requirement in

Don't attach a requirement to the side of the design with a flag or a special case.
Ask what you would build if this requirement had been known from the first day, and move toward that.

Example: the user can reorder the palette, and every stitch refers to a palette item by its index.
Moving the items would mean updating every stitch after each move.
Instead, the palette keeps the visual order in a separate list of positions, so the indexes never change and the stitches aren't touched.

Think about the whole design, but deliver it in steps that each work.

## Remove first

Before adding, delete what the change makes unnecessary: dead code, duplicate checks, wrappers with one caller.
Then build on what is left.

When you replace an internal API, move every caller and delete the old one in the same change.
The project doesn't maintain backward compatibility at the moment, and that includes the `.embproj` format.

## Validate at the boundary

Check data where it enters the system: pattern and palette files, stored settings, user input, and calls into a Wasm module.
Turn it into a domain type there, and return an error the user can understand.

Past that point, trust the types.
A second check inside hides the place where wrong data really got in.

## Prefer deep modules

A deep module hides a lot of behavior behind a small interface.
The interface is everything a caller must know: the signature, the order of calls, the errors, and the side effects.

- **Deletion test:** imagine the module is gone.
  If the complexity disappears too, the module only forwarded calls, so inline it.
  If the complexity spreads to the callers, the module is useful.
- Ask whether the interface can have fewer methods or simpler parameters.
- Add an abstraction when there are two real implementations, not one real and one imagined.
- If a test has to reach past the interface, the module probably has the wrong shape.

## Separate logic from the framework

Put calculations and rules into plain functions and types, without Vue, Tauri, or browser APIs.
Components and stores call them and deal with the framework.
The logic can then be tested without a browser and reused.

## Spare the reader

A reader should quickly answer two questions: "Where does this value come from?" and "What can change it?"

- Remove layers that only pass values along.
- Return a value instead of mutating one.
- Keep state in the narrowest scope that works: a local variable before a component, a component before a store.
- Follow the pattern the neighboring code uses, unless replacing that pattern is the task.

## Stop early

Build what the task asks for.
Options, parameters, and extension points for a future need make today's code harder to read, and the future need usually turns out different.
