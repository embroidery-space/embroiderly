# Embroiderly UI Kit

A custom component library built specifically for the Embroiderly application.

## Why a Custom UI Kit?

We moved away from complete UI libraries like [PrimeVue](https://primevue.com) and [Nuxt UI](https://ui.nuxt.com) in favor of a custom solution.
While these libraries are excellent and served as inspiration, they come with trade-offs that didn't align with our needs:

- **Bundle size**: Full-featured UI libraries include many components and features we don't use.
- **Customization limits**: Achieving a desired look often requires fighting against the library's design system.
- **Dependency on external roadmaps**: Updates and breaking changes are outside of our control.

## Native First

Our components don't depend on a headless UI library.
Each component is a single SFC built on a few small kit composables and on the web platform wherever it covers the behavior on every target:

This keeps the kit small, makes each component easy to read and change, and keeps it independent of anyone else's roadmap.
The kit's components:

Browser support follows [Baseline](https://web-platform-dx.github.io/baseline/).
RTL, SSR, virtualization, native form submission, and touch-specific gestures are not supported, as we currently don't need such features.

## Nord Theme

The application uses the [Nord](https://www.nordtheme.com) color palette — a calm, arctic-inspired theme that provides excellent readability and a cohesive visual experience.

The design tokens showcased in this documentation reflect the Nord palette adapted for both light and dark modes.
