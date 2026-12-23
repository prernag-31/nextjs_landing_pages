import { createElement, Fragment } from "react";
import { attributesToProps } from "html-react-parser";
import { renderBody } from "../../lib/render-body.mjs";

// Reuse the authored root element; no extra wrapper changes selectors or layout.
export default function TemplateSection({ section, values = {} }) {
  return createElement(
    Fragment,
    null,
    section.before,
    createElement(section.tag, {
      ...attributesToProps(section.attributes),
      dangerouslySetInnerHTML: { __html: renderBody(section.html, values) },
    }),
    section.after,
  );
}
