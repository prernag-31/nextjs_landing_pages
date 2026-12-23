import { createElement as h } from "react";
import { resolveValue } from "./values.mjs";

// Native React markup retains the existing CSS and runtime form/slider anchors.
export default function Footer({ config, values = {}, all }) {
  return h(
    "section",
    { className: "bg-white border-t border-gray-200 py-6" },
    "\r\n        ",
    h(
      "div",
      { className: "max-w-[1280px] w-[90%] mx-auto px-4" },
      "\r\n\r\n            ",
      h(
        "p",
        { className: "text-[11px] text-gray-700 leading-relaxed text-center" },
        config.copy["amrita_online_amrita_vishwa_vidyapeetham"],
      ),
      "\r\n\r\n        ",
    ),
    "\r\n    ",
  );
}
