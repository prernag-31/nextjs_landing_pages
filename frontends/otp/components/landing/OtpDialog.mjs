import { resolveValue, createFormElement } from "./values.mjs";

// Native React markup retains the existing CSS and runtime form/slider anchors.
export default function OtpDialog({ config, values = {}, all }) {
  const h = createFormElement(values);
  switch (config.variant) {
    case "otp-form":
      return h(
        "form",
        { id: "otp-form", className: "space-y-4 bg-white p-6 rounded" },
        "\r\n                        ",
        h(
          "div",
          { className: "text-center px-3 pt-3 pb-1 text-[#1A325D]" },
          "\r\n                            ",
          h(
            "div",
            { className: " px-2 rounded-[14px]" },
            "\r\n                                ",
            h(
              "h2",
              {
                className:
                  "text-center font-semibold mb-1 text-[25px] max-sm:text-2xl text-[#B60649] inline-flex font-[roboto] merriweather",
              },
              config.copy["otp_verification"],
            ),
            "\r\n\r\n                                ",
            h(
              "p",
              {
                className:
                  "text-center font-[inter] text-xs text-[#888888] pb-1 max-sm:pb-3 info merriweather",
              },
              config.copy["you_are_a_step_closer_to"],
            ),
            "\r\n                                ",
            "\r\n                                ",
            h(
              "div",
              {
                id: "error-container",
                className:
                  "text-[#ff2f00] bg-white py-2 rounded-md text-sm hidden text-center font-medium",
              },
              "\r\n                                ",
            ),
            "\r\n\r\n                            ",
          ),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h("div", {
          className: "text-gray-600 text-sm mb-2 otp-text merriweather",
        }),
        "\r\n\r\n                        ",
        "\r\n                        ",
        h("div", {
          id: "otp-error",
          className: "text-red-500 text-sm hidden merriweather",
        }),
        "\r\n\r\n                        ",
        "\r\n                        ",
        h(
          "div",
          {},
          "\r\n                            ",
          h(
            "label",
            {
              htmlFor: "otp",
              className:
                "block text-sm font-medium text-gray-700 mb-1 merriweather",
            },
            config.copy["enter_otp"],
          ),
          "\r\n                            ",
          h("input", {
            id: "otp",
            type: "text",
            placeholder: config.fields["otp_placeholder"],
            maxLength: "5",
            className:
              "w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-[#1a2d5a] focus:outline-none text-center tracking-widest",
          }),
          "\r\n                        ",
        ),
        "\r\n                        ",
        "\r\n                        ",
        h(
          "button",
          {
            type: "submit",
            className:
              "w-full bg-[#B60649] text-white font-medium py-2 px-4 rounded transition duration-300 cursor-pointer",
          },
          config.copy["verify_otp"],
        ),
        "\r\n                    ",
      );
    case "popup-otp-form":
      return h(
        "form",
        { id: "popup-otp-form", className: "space-y-4" },
        "\r\n                        ",
        h(
          "div",
          { className: "text-center" },
          "\r\n                            ",
          h(
            "h2",
            { className: "text-[22px] font-semibold text-[#B60649]" },
            config.copy["otp_verification"],
          ),
          "\r\n                            ",
          h(
            "p",
            { className: "text-xs text-[#888888] mt-1" },
            config.copy["you_are_a_step_closer_to"],
          ),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h("div", {
          id: "popup-otp-error",
          className: "text-red-500 text-sm hidden",
        }),
        "\r\n                        ",
        h("div", { className: "popup-otp-text text-gray-600 text-sm" }),
        "\r\n                        ",
        h(
          "div",
          {},
          "\r\n                            ",
          h(
            "label",
            { className: "block text-sm font-medium text-gray-700 mb-1" },
            config.copy["enter_otp"],
          ),
          "\r\n                            ",
          h("input", {
            id: "popup-otp",
            type: "text",
            placeholder: config.fields["popup_otp_placeholder"],
            maxLength: "5",
            className:
              "w-full px-3 py-2 border border-gray-300 rounded text-sm text-center tracking-widest",
          }),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h(
          "button",
          {
            type: "submit",
            className:
              "w-full bg-[#B60649] text-white font-medium py-2 px-4 rounded transition cursor-pointer",
          },
          config.copy["verify_otp"],
        ),
        "\r\n                    ",
      );
    default:
      throw new Error("Unknown OtpDialog variant");
  }
}
