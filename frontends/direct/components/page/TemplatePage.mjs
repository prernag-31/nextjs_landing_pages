import { createElement } from "react";
import TemplateSection from "./TemplateSection.mjs";

// A named section can be replaced by a native React component without changing siblings.
export default function TemplatePage({
  sections,
  values = {},
  components = {},
}) {
  return createElement(
    "div",
    null,
    ...sections.map((section) => {
      const Component = Object.hasOwn(components, section.key)
        ? components[section.key]
        : TemplateSection;
      return createElement(Component, { key: section.key, section, values });
    }),
  );
}
