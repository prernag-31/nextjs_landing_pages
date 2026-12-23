import { createElement } from "react";
// React escapes the resolved value; do not HTML-encode it a second time.
export function resolveValue(template, values) {
  return template.replace(
    /__(CSRF|PAGE_URL|EMAIL_HASH|PHONE_HASH|QUERY_[a-z_]+)__/g,
    (_, key) => String(values[key] ?? ""),
  );
}

const controls = new Set(["input", "select", "textarea", "button"]);
export function createFormElement(values) {
  return (type, props, ...children) =>
    createElement(
      type,
      typeof type === "string" && controls.has(type)
        ? { ...props, disabled: values.PAGE_READY === false || props?.disabled }
        : props,
      ...children,
    );
}
