import { createElement as h } from "react";
import { resolveValue } from "./values.mjs";

// Native React markup retains the existing CSS and runtime form/slider anchors.
export default function Header({ config, values = {}, all }) {
  switch (config.variant) {
    case "landing":
      return h(
        "header",
        { className: "bg-white shadow-sm sticky top-0 z-50" },
        "\r\n        ",
        "\r\n        ",
        h(
          "div",
          {
            className:
              "max-w-[1280px] w-[90%] mx-auto md:px-4 py-3 flex items-center justify-between",
          },
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "div",
            { className: "flex items-center gap-2" },
            "\r\n                ",
            h("img", {
              src: config.images["img_src"],
              alt: config.images["img_alt"],
              className: "h-auto max-sm:w-[150px] md:h-12 w-auto",
            }),
            "\r\n            ",
          ),
          "\r\n\r\n\r\n            ",
          h(
            "div",
            { className: "text-center" },
            "\r\n                ",
            h(
              "a",
              {
                href: "#",
                className:
                  "inline-flex items-center gap-3 text-white font-semibold text-sm px-4 py-2 md:px-8 md:py-3 rounded-full shadow-lg hover:scale-105 transition scroll-to-form",
                style: {
                  background:
                    "linear-gradient(180deg, #B60649 0%, #FF286B 100%)",
                },
              },
              config.copy["download_brochure"],
              h(
                "svg",
                {
                  className: "hidden md:block",
                  width: "18",
                  height: "18",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  xmlns: "http://www.w3.org/2000/svg",
                },
                "\r\n                        ",
                h("path", {
                  d: "M5 12H19M19 12L13 6M19 12L13 18",
                  stroke: "white",
                  strokeWidth: "2",
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                }),
                "\r\n                    ",
              ),
              "\r\n                ",
            ),
            "\r\n            ",
          ),
          "\r\n\r\n        ",
        ),
        "\r\n\r\n    ",
      );
    case "thankyou":
      return h(
        "header",
        { className: "bg-white shadow-sm" },
        "\r\n        ",
        "\r\n        ",
        h(
          "div",
          {
            className:
              "max-w-[1280px] w-[90%] mx-auto px-4 py-3 flex items-center justify-between",
          },
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "div",
            { className: "flex items-center gap-2" },
            "\r\n                ",
            h("img", {
              src: config.images["img_src"],
              alt: config.images["img_alt"],
              className: "h-auto max-sm:w-[150px] md:h-12 w-auto",
            }),
            "\r\n            ",
          ),
          "\r\n\r\n            ",
          "\r\n            ",
          "\r\n\r\n        ",
        ),
        "\r\n\r\n    ",
      );
    default:
      throw new Error("Unknown Header variant");
  }
}
