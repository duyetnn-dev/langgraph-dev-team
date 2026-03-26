import type { FormInstance } from "antd";

/**
 * Returns `true` when the submit button should be disabled.
 *
 * A form is considered "not ready" when:
 * - At least one of the required fields has not been touched yet, OR
 * - At least one field currently has a validation error.
 *
 * This is a plain utility — NOT a React hook. It is safe to call inside
 * render-props, callbacks, and non-component functions.
 *
 * @param form           - The Ant Design `FormInstance` returned by `Form.useForm`.
 * @param requiredFields - Names of the fields that must be filled before submitting.
 */
export function isFormSubmitDisabled(
  form: FormInstance,
  requiredFields: string[]
): boolean {
  const isTouched = form.isFieldsTouched(requiredFields, true);
  const hasErrors = form.getFieldsError().some(({ errors }) => errors.length > 0);

  return !isTouched || hasErrors;
}
