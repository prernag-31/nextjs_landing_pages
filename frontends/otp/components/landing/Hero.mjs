import { createElement as h } from "react";
import { resolveValue } from "./values.mjs";
import Forms from "./Forms.mjs";
import OtpDialog from "./OtpDialog.mjs";

// Native React markup retains the existing CSS and runtime form/slider anchors.
export default function Hero({ config, values = {}, all }) {
  return h(
    "section",
    {
      style: {
        "--mba-hero-mobile": `url(${JSON.stringify(config.backgrounds.mobile)})`,
        "--mba-hero-desktop": `url(${JSON.stringify(config.backgrounds.desktop)})`,
      },
      className:
        "mba-native-hero relative bg-no-repeat bg-top md:bg-center bg-cover \r\n    bg-[linear-gradient(320.1deg,rgba(255,255,255,0.26)_28.94%,#000000_99.96%),url('./images/Mobilebanneramrita.png')] \r\n    \r\n    md:bg-[linear-gradient(270.1deg,rgba(255,255,255,0.26)_28.94%,#000000_99.96%),url('./images/banner-image.jpg')]",
    },
    "\r\n\r\n        ",
    "\r\n        ",
    "\r\n\r\n        ",
    "\r\n        ",
    h(
      "div",
      {
        className:
          "max-w-[1280px] w-[95%] md:w-[90%] mx-auto px-2 lg:px-6 py-10 lg:py-16",
      },
      "\r\n            ",
      h(
        "div",
        { className: "grid gap-8 xl:grid-cols-2 items-start" },
        "\r\n\r\n                ",
        "\r\n                ",
        h(
          "div",
          { className: "text-white space-y-4" },
          "\r\n\r\n                    ",
          "\r\n                    ",
          h(
            "div",
            {
              className:
                "inline-block h-max rounded-t-full rounded-br-full shadow-md",
            },
            "\r\n                        ",
            h(
              "div",
              {
                id: "hero-title-strip",
                className:
                  "absolute h-[60px] md:h-[90px] w-[80%] md:h-[100px] md:w-[60%] left-0 top-[35px] md:top-[50px] z-[1]",
                style: {
                  background:
                    "linear-gradient(90.06deg, #B60649 0.05%, #D10946 26.39%, rgba(185, 14, 79, 0) 79.06%)",
                },
              },
              "\r\n                        ",
            ),
            "\r\n                        ",
            h(
              "p",
              {
                className:
                  "text-[35px] md:text-[70px] font-semibold relative z-[2] md:leading-[60px]",
              },
              config.copy["online_mba"],
            ),
            "\r\n                    ",
          ),
          "\r\n\r\n                    ",
          "\r\n                    ",
          h(
            "div",
            {},
            "\r\n                        ",
            h(
              "p",
              { className: " md:text-[25px]" },
              config.copy["online_master_of_business_administration_by"],
            ),
            "\r\n                        ",
            h(
              "h1",
              { className: "text-[22px] md:text-[40px] font-semibold" },
              config.copy["amrita_vishwa_vidyapeetham"],
            ),
            "\r\n                    ",
          ),
          "\r\n\r\n                    ",
          "\r\n                    ",
          h(
            "ul",
            { className: "space-y-1 md:space-y-2 text-sm md:text-base" },
            "\r\n                        ",
            h(
              "li",
              { className: "flex items-center gap-2" },
              "\r\n                            ",
              h(
                "span",
                { className: "" },
                "\r\n                                ",
                h(
                  "svg",
                  {
                    width: "23",
                    height: "22",
                    viewBox: "0 0 23 22",
                    fill: "none",
                    xmlns: "http://www.w3.org/2000/svg",
                  },
                  "\r\n                                    ",
                  h("path", {
                    d: "M11.5 0C5.1635 0 0 4.71963 0 10.5114C0 16.3032 5.1635 21.0229 11.5 21.0229C17.8365 21.0229 23 16.3032 23 10.5114C23 4.71963 17.8365 0 11.5 0ZM16.997 8.0938L10.4765 14.0538C10.3155 14.2009 10.097 14.285 9.867 14.285C9.637 14.285 9.4185 14.2009 9.2575 14.0538L6.003 11.079C5.6695 10.7742 5.6695 10.2697 6.003 9.96483C6.3365 9.66 6.8885 9.66 7.222 9.96483L9.867 12.3825L15.778 6.97959C16.1115 6.67476 16.6635 6.67476 16.997 6.97959C17.3305 7.28442 17.3305 7.77845 16.997 8.0938Z",
                    fill: "url(#paint0_linear_6429_1226)",
                  }),
                  "\r\n                                    ",
                  h(
                    "defs",
                    {},
                    "\r\n                                        ",
                    h(
                      "lineargradient",
                      {
                        id: "paint0_linear_6429_1226",
                        x1: "0",
                        y1: "10.5114",
                        x2: "23",
                        y2: "10.5114",
                        gradientUnits: "userSpaceOnUse",
                      },
                      "\r\n                                            ",
                      h("stop", { stopColor: "#B60649" }),
                      "\r\n                                            ",
                      h("stop", { offset: "0.333333", stopColor: "#D10946" }),
                      "\r\n                                            ",
                      h("stop", { offset: "0.666667", stopColor: "#FF286B" }),
                      "\r\n                                            ",
                      h("stop", { offset: "1", stopColor: "#B90E4F" }),
                      "\r\n                                        ",
                    ),
                    "\r\n                                    ",
                  ),
                  "\r\n                                ",
                ),
                "\r\n\r\n                            ",
              ),
              config.copy["easy_emi_options_available"],
            ),
            "\r\n                        ",
            h(
              "li",
              { className: "flex items-center gap-2" },
              "\r\n                            ",
              h(
                "span",
                { className: "" },
                "\r\n                                ",
                h(
                  "svg",
                  {
                    width: "23",
                    height: "22",
                    viewBox: "0 0 23 22",
                    fill: "none",
                    xmlns: "http://www.w3.org/2000/svg",
                  },
                  "\r\n                                    ",
                  h("path", {
                    d: "M11.5 0C5.1635 0 0 4.71963 0 10.5114C0 16.3032 5.1635 21.0229 11.5 21.0229C17.8365 21.0229 23 16.3032 23 10.5114C23 4.71963 17.8365 0 11.5 0ZM16.997 8.0938L10.4765 14.0538C10.3155 14.2009 10.097 14.285 9.867 14.285C9.637 14.285 9.4185 14.2009 9.2575 14.0538L6.003 11.079C5.6695 10.7742 5.6695 10.2697 6.003 9.96483C6.3365 9.66 6.8885 9.66 7.222 9.96483L9.867 12.3825L15.778 6.97959C16.1115 6.67476 16.6635 6.67476 16.997 6.97959C17.3305 7.28442 17.3305 7.77845 16.997 8.0938Z",
                    fill: "url(#paint0_linear_6429_1226)",
                  }),
                  "\r\n                                    ",
                  h(
                    "defs",
                    {},
                    "\r\n                                        ",
                    h(
                      "lineargradient",
                      {
                        id: "paint0_linear_6429_1226",
                        x1: "0",
                        y1: "10.5114",
                        x2: "23",
                        y2: "10.5114",
                        gradientUnits: "userSpaceOnUse",
                      },
                      "\r\n                                            ",
                      h("stop", { stopColor: "#B60649" }),
                      "\r\n                                            ",
                      h("stop", { offset: "0.333333", stopColor: "#D10946" }),
                      "\r\n                                            ",
                      h("stop", { offset: "0.666667", stopColor: "#FF286B" }),
                      "\r\n                                            ",
                      h("stop", { offset: "1", stopColor: "#B90E4F" }),
                      "\r\n                                        ",
                    ),
                    "\r\n                                    ",
                  ),
                  "\r\n                                ",
                ),
                "\r\n\r\n                            ",
              ),
              config.copy["100_placement_assistance"],
            ),
            "\r\n                        ",
            h(
              "li",
              { className: "flex items-center gap-2" },
              "\r\n                            ",
              h(
                "span",
                { className: "" },
                "\r\n                                ",
                h(
                  "svg",
                  {
                    width: "23",
                    height: "22",
                    viewBox: "0 0 23 22",
                    fill: "none",
                    xmlns: "http://www.w3.org/2000/svg",
                  },
                  "\r\n                                    ",
                  h("path", {
                    d: "M11.5 0C5.1635 0 0 4.71963 0 10.5114C0 16.3032 5.1635 21.0229 11.5 21.0229C17.8365 21.0229 23 16.3032 23 10.5114C23 4.71963 17.8365 0 11.5 0ZM16.997 8.0938L10.4765 14.0538C10.3155 14.2009 10.097 14.285 9.867 14.285C9.637 14.285 9.4185 14.2009 9.2575 14.0538L6.003 11.079C5.6695 10.7742 5.6695 10.2697 6.003 9.96483C6.3365 9.66 6.8885 9.66 7.222 9.96483L9.867 12.3825L15.778 6.97959C16.1115 6.67476 16.6635 6.67476 16.997 6.97959C17.3305 7.28442 17.3305 7.77845 16.997 8.0938Z",
                    fill: "url(#paint0_linear_6429_1226)",
                  }),
                  "\r\n                                    ",
                  h(
                    "defs",
                    {},
                    "\r\n                                        ",
                    h(
                      "lineargradient",
                      {
                        id: "paint0_linear_6429_1226",
                        x1: "0",
                        y1: "10.5114",
                        x2: "23",
                        y2: "10.5114",
                        gradientUnits: "userSpaceOnUse",
                      },
                      "\r\n                                            ",
                      h("stop", { stopColor: "#B60649" }),
                      "\r\n                                            ",
                      h("stop", { offset: "0.333333", stopColor: "#D10946" }),
                      "\r\n                                            ",
                      h("stop", { offset: "0.666667", stopColor: "#FF286B" }),
                      "\r\n                                            ",
                      h("stop", { offset: "1", stopColor: "#B90E4F" }),
                      "\r\n                                        ",
                    ),
                    "\r\n                                    ",
                  ),
                  "\r\n                                ",
                ),
                "\r\n\r\n                            ",
              ),
              config.copy["24_7_learner_support"],
            ),
            "\r\n                    ",
          ),
          "\r\n\r\n                    ",
          "\r\n                    ",
          "\r\n\r\n                    ",
          "\r\n                    ",
          h(
            "div",
            {
              className:
                "mt-6 grid grid-cols-4 md:grid-cols-4 gap-1 md:gap-3 items-center",
            },
            "\r\n                        ",
            h("img", {
              src: config.images["img_src"],
              className:
                "h-[70px] w-full min-w-0 border border-[#AE005E] object-contain bg-white rounded-md px-1 py-2 md:px-2 md:py-2",
              alt: config.images["img_alt"],
            }),
            "\r\n                        ",
            h("img", {
              src: config.images["img_src_2"],
              className:
                "h-[70px] w-full min-w-0 border border-[#AE005E] object-contain bg-white rounded-md px-1 py-2 md:px-2 md:py-2",
              alt: config.images["img_alt_2"],
            }),
            "\r\n                        ",
            h("img", {
              src: config.images["img_src_3"],
              className:
                "h-[70px] w-full min-w-0 border border-[#AE005E] object-contain bg-white rounded-md px-1 py-2 md:px-2 md:py-2",
              alt: config.images["img_alt_3"],
            }),
            "\r\n                        ",
            h("img", {
              src: config.images["img_src_4"],
              className:
                "h-[70px] w-full min-w-0 border border-[#AE005E] object-contain bg-white rounded-md px-1 py-2 md:px-2 md:py-2",
              alt: config.images["img_alt_4"],
            }),
            "\r\n                    ",
          ),
          "\r\n                ",
        ),
        "\r\n\r\n                ",
        "\r\n                ",
        h(
          "div",
          {
            className:
              "bg-white rounded-xl shadow-2xl max-w-md w-full ml-auto relative p-2 z-[2]",
            id: "main-form-body",
          },
          "\r\n                    ",
          "\r\n                    ",
          h(
            "div",
            { className: "bg-[#B60649] text-white rounded-xl px-6 py-4" },
            "\r\n                        ",
            h(
              "h3",
              { className: "md:text-[30px] font-semibold text-center" },
              config.copy["download_brochure"],
            ),
            "\r\n                        ",
            h(
              "p",
              {
                className:
                  "text-xs md:text-[13px] opacity-90 text-center hidden md:block",
              },
              config.copy["get_information_about_program_and_admissions"],
            ),
            "\r\n                    ",
          ),
          "\r\n\r\n                    ",
          "\r\n                    ",
          h(Forms, { config: all.forms["main-form"], values }),
          "\r\n                ",
        ),
        "\r\n                ",
        "\r\n                ",
        h(
          "div",
          {
            className:
              "bg-white rounded-xl shadow-2xl max-w-md w-full ml-auto relative p-6 z-[2] hidden text-center",
            id: "not-eligible-body",
          },
          "\r\n                    ",
          h(
            "div",
            { className: "bg-[#B60649] text-white rounded-xl px-6 py-4 mb-4" },
            "\r\n                        ",
            h(
              "h3",
              { className: "md:text-[24px] font-semibold text-center" },
              config.copy["thank_you_for_your_interest"],
            ),
            "\r\n                    ",
          ),
          "\r\n                    ",
          h(
            "div",
            { className: "py-4 space-y-3" },
            "\r\n                        ",
            h(
              "svg",
              {
                className: "mx-auto",
                width: "60",
                height: "60",
                viewBox: "0 0 24 24",
                fill: "none",
                xmlns: "http://www.w3.org/2000/svg",
              },
              "\r\n                            ",
              h("path", {
                d: "M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z",
                fill: "#B60649",
              }),
              "\r\n                            ",
              h("path", {
                d: "M8 12.5L10.8 15.3L16.5 9.5",
                stroke: "white",
                strokeWidth: "2",
                strokeLinecap: "round",
                strokeLinejoin: "round",
              }),
              "\r\n                        ",
            ),
            "\r\n                        ",
            h(
              "h4",
              { className: "text-[18px] font-semibold text-gray-800" },
              config.copy["thank_you_for_getting_in_touch"],
            ),
            "\r\n                        ",
            h(
              "p",
              { className: "text-sm text-gray-600" },
              config.copy["your_enquiry_has_been_sent_to"],
            ),
            "\r\n                        ",
            h(
              "p",
              { className: "text-sm text-gray-600" },
              config.copy["you_can_expect_them_to_contact"],
            ),
            "\r\n                    ",
          ),
          "\r\n                ",
        ),
        "\r\n\r\n                ",
        h(
          "div",
          {
            className:
              "bg-white rounded-xl shadow-2xl max-w-md w-full ml-auto relative p-2 z-[2] hidden",
            id: "otp-form-body",
          },
          "\r\n                    ",
          h(OtpDialog, { config: all.otp["otp-form"], values }),
          "\r\n                ",
        ),
        "\r\n\r\n            ",
      ),
      "\r\n        ",
    ),
    "\r\n    ",
  );
}
