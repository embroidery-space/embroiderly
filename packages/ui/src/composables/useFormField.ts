import { computed, inject, provide, useId } from "vue";
import type { ComputedRef, InjectionKey, Ref } from "vue";

/** The event of a control that triggers the validation of its field. */
export type FormEventType = "blur" | "change";

export interface FormError {
  /** The dot path of the field in the form state, e.g. `address.street`. */
  name: string;
  message: string;
}

/** The context provided by `Form`. */
export interface FormContext {
  errors: Readonly<Ref<FormError[]>>;
  disabled: Readonly<Ref<boolean>>;
  validateField: (name: string, trigger: FormEventType) => void;
}

/** The context provided by `FormField`. */
export interface FormFieldContext {
  name?: string;

  ariaId: string;
  labelId?: string;

  error?: string;
  hint?: string;
  description?: string;
  help?: string;
}

export const formContextKey: InjectionKey<FormContext> = Symbol("embroiderly-ui.form");
export const formFieldKey: InjectionKey<ComputedRef<FormFieldContext> | undefined> =
  Symbol("embroiderly-ui.form-field");
export const inputIdKey: InjectionKey<Ref<string | undefined> | undefined> = Symbol("embroiderly-ui.input-id");

interface UseFormFieldProps {
  disabled?: boolean | undefined;
  /** The control's own description. When set, the control is described by the element with `descriptionId`. */
  description?: string | undefined;
}

interface UseFormFieldOptions {
  /**
   * Whether the control is the target of the `FormField` label.
   * Set to `false` for controls that render several focusable elements (e.g. `RadioGroup`).
   * @default true
   */
  bind?: boolean;
}

/** Wires a control to the surrounding `FormField` and `Form`, if they are present. */
export function useFormField(props?: UseFormFieldProps, options?: UseFormFieldOptions) {
  const form = inject(formContextKey, undefined);
  const field = inject(formFieldKey, undefined);
  const inputId = inject(inputIdKey, undefined);

  // Block nested injections, so that nested controls (e.g. the `Input` inside `InputTags`) don't duplicate IDs and events.
  provide(formFieldKey, undefined);
  provide(inputIdKey, undefined);

  // Removes `for` from the label, e.g. for `RadioGroup`.
  if (field && inputId && options?.bind === false) inputId.value = undefined;

  const descriptionId = useId();
  const fallbackId = useId();
  const id = computed(() => (field ? inputId?.value : fallbackId));
  const disabled = computed(() => form?.disabled.value || props?.disabled || undefined);

  function describedByParts(): string[] {
    const parts: string[] = [];

    if (field?.value) {
      const { ariaId, hint, description, error, help } = field.value;

      if (hint) parts.push(`${ariaId}-hint`);
      if (description) parts.push(`${ariaId}-description`);
      if (error) parts.push(`${ariaId}-error`);
      else if (help) parts.push(`${ariaId}-help`);
    }

    if (props?.description) parts.push(descriptionId);

    return parts;
  }

  const ariaAttrs = computed(() => {
    const attrs: Record<string, string | true> = {};
    if (field?.value.error) attrs["aria-invalid"] = true;

    const parts = describedByParts();
    if (parts.length > 0) attrs["aria-describedby"] = parts.join(" ");

    return attrs;
  });

  /** ARIA attributes for composite controls that have several focusable elements. */
  const groupAttrs = computed(() => {
    if (!field?.value) return {};

    const attrs: Record<string, string | true> = { role: "group" };
    if (field.value.labelId) attrs["aria-labelledby"] = field.value.labelId;
    if (field.value.error) attrs["aria-invalid"] = true;

    const parts = describedByParts();
    if (parts.length > 0) attrs["aria-describedby"] = parts.join(" ");

    return attrs;
  });

  /** Validates the field of the form, if the control is inside the `FormField` with a `name`. */
  function validateField(trigger: FormEventType) {
    const name = field?.value.name;
    if (form && name) form.validateField(name, trigger);
  }

  return {
    id,
    labelId: computed(() => field?.value.labelId),
    /** The ID for the element with the control's own description. */
    descriptionId,
    disabled,
    ariaAttrs,
    groupAttrs,
    validateField,
  };
}
