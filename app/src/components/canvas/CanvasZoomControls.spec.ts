import { App } from "@embroiderly/ui";

import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { defineComponent } from "vue";

import { renderComponent } from "~test-utils/render-component.ts";

import CanvasZoomControls from "./CanvasZoomControls.vue";

const CanvasZoomControlsWrapper = defineComponent({
  components: { App, CanvasZoomControls },
  inheritAttrs: false,
  template: `<App><CanvasZoomControls v-bind="$attrs" /></App>`,
});

describe("CanvasZoomControls", () => {
  test("displays zoom controls", async () => {
    const screen = await renderComponent(CanvasZoomControlsWrapper, {
      props: { modelValue: 50 },
    });

    // Input number.
    await expect.element(screen.getByRole("spinbutton")).toBeVisible();

    // Dropdown trigger button.
    await expect.element(page.getByRole("button", { expanded: false })).toBeVisible();

    // Zoom in/out buttons of the input number.
    await expect.element(screen.getByRole("button", { name: "Zoom In" })).toBeVisible();
    await expect.element(screen.getByRole("button", { name: "Zoom Out" })).toBeVisible();
  });

  test("disables zoom controls", async () => {
    const screen = await renderComponent(CanvasZoomControlsWrapper, {
      props: { modelValue: 50, disabled: true },
    });

    // Input number.
    await expect.element(screen.getByRole("spinbutton")).toBeDisabled();

    // Dropdown button.
    await expect.element(page.getByRole("button", { expanded: false })).toBeDisabled();

    // Zoom in/out buttons of the input number.
    await expect.element(screen.getByRole("button", { name: "Zoom In" })).toBeDisabled();
    await expect.element(screen.getByRole("button", { name: "Zoom Out" })).toBeDisabled();
  });

  describe("zoom buttons", () => {
    test("clicking zoom-in button emits update:modelValue event with value + 10", async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(screen.getByRole("button", { name: "Zoom In" }));

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith(60);
    });

    test("clicking zoom-out button emits update:modelValue event with value - 10", async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(screen.getByRole("button", { name: "Zoom Out" }));

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith(40);
    });

    test("zoom-in action respects max boundary", async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 95, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(screen.getByRole("button", { name: "Zoom In" }));

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith(100);
    });

    test("zoom-out action respects min boundary", async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 5, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(screen.getByRole("button", { name: "Zoom Out" }));

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith(1);
    });
  });

  describe("dropdown menu", () => {
    test("displays zoom options", async () => {
      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50 },
      });

      await userEvent.click(page.getByRole("button", { expanded: false }));

      await expect.element(screen.getByRole("menuitem", { name: "Fit" }).first()).toBeVisible();
      await expect.element(screen.getByRole("menuitem", { name: "Fit Width" })).toBeVisible();
      await expect.element(screen.getByRole("menuitem", { name: "Fit Height" })).toBeVisible();
    });

    test('clicking "Fit" item emits update:modelValue event with "fit"', async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(page.getByRole("button", { expanded: false }));
      await userEvent.click(screen.getByRole("menuitem", { name: "Fit" }).first());

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith("fit");
    });

    test('clicking "Fit Width" item emits update:modelValue event with "fit-width"', async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(page.getByRole("button", { expanded: false }));
      await userEvent.click(screen.getByRole("menuitem", { name: "Fit Width" }));

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith("fit-width");
    });

    test('clicking "Fit Height" item emits update:modelValue event with "fit-height"', async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(page.getByRole("button", { expanded: false }));
      await userEvent.click(screen.getByRole("menuitem", { name: "Fit Height" }));

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith("fit-height");
    });
  });

  describe("input number", () => {
    test("changing the value emits update:modelValue event with the entered number", async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.fill(screen.getByRole("spinbutton"), "75");
      await userEvent.keyboard("{Enter}");

      expect(onUpdateModelValue).toHaveBeenCalledWith(75);
    });

    test("clearing the value keeps the current zoom", async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      const input = screen.getByRole("spinbutton");
      // A click on the unfocused field selects its text.
      await userEvent.click(input);
      await userEvent.keyboard("{Backspace}{Tab}");

      await expect.element(input).toHaveValue("50");
      expect(onUpdateModelValue).not.toHaveBeenCalled();
    });
  });

  describe("input number keys", () => {
    test("pressing ArrowUp emits update:modelValue event with value + 10", async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(screen.getByRole("spinbutton"));
      await userEvent.keyboard("{ArrowUp}");

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith(60);
    });

    test("pressing ArrowDown emits update:modelValue event with value - 10", async () => {
      const onUpdateModelValue = vi.fn();

      const screen = await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.click(screen.getByRole("spinbutton"));
      await userEvent.keyboard("{ArrowDown}");

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith(40);
    });
  });

  describe("keyboard shortcuts", () => {
    test("Ctrl++ triggers zoom-in action", async () => {
      const onUpdateModelValue = vi.fn();

      await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.keyboard("{Control>}={/Control}");

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith(60);
    });

    test("Ctrl+- triggers zoom-out action", async () => {
      const onUpdateModelValue = vi.fn();

      await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.keyboard("{Control>}-{/Control}");

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith(40);
    });

    test("Ctrl+0 triggers fit action", async () => {
      const onUpdateModelValue = vi.fn();

      await renderComponent(CanvasZoomControlsWrapper, {
        props: { modelValue: 50, "onUpdate:modelValue": onUpdateModelValue },
      });

      await userEvent.keyboard("{Control>}0{/Control}");

      expect(onUpdateModelValue).toHaveBeenCalledTimes(1);
      expect(onUpdateModelValue).toHaveBeenCalledWith("fit");
    });
  });
});
