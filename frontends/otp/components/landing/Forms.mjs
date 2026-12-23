import { sharedLinks } from "../../../../contracts/shared-links.mjs";
import { resolveValue, createFormElement } from "./values.mjs";
import OtpDialog from "./OtpDialog.mjs";

// Native React markup retains the existing CSS and runtime form/slider anchors.
export default function Forms({ config, values = {}, all }) {
  const h = createFormElement(values);
  switch (config.variant) {
    case "main-form":
      return h(
        "form",
        { id: "main-form", noValidate: true, className: "space-y-1 p-2" },
        "\r\n                        ",
        "\r\n                        ",
        h(
          "div",
          {
            id: "error-container",
            className:
              "text-[#ff2f00] bg-white py-2 rounded-md text-sm hidden text-center font-medium",
          },
          "\r\n                        ",
        ),
        "\r\n                        ",
        h("input", {
          type: "hidden",
          name: "csrf_token",
          value: resolveValue(config.fields["csrf_token_value"], values),
        }),
        "\r\n                        ",
        h(
          "div",
          { className: "grid grid-cols-2 gap-4 " },
          "\r\n                            ",
          h(
            "div",
            {},
            h(
              "label",
              {
                htmlFor: "first-name",
                className:
                  "text-[11px] text-[#334C4C] font-medium merriweather",
              },
              config.copy["first_name"],
            ),
            "\r\n                                ",
            h("input", {
              id: "first-name",
              type: "text",
              placeholder: config.fields["first_name_placeholder"],
              className:
                " w-full px-2 py-[8px] border border-gray-300 rounded text-[12px] bg-[#F8F9FA]   text-black ",
            }),
            "\r\n                                ",
            h("p", {
              id: "first-name-error",
              className: "text-red-500 text-[10px] mt-1 hidden",
            }),
            "\r\n                            ",
          ),
          "\r\n                            ",
          h(
            "div",
            {},
            h(
              "label",
              {
                htmlFor: "last-name",
                className: "text-[11px] text-[#334C4C] font-medium",
              },
              config.copy["last_name"],
            ),
            "\r\n                                ",
            h("input", {
              id: "last-name",
              type: "text",
              placeholder: config.fields["last_name_placeholder"],
              className:
                " w-full px-2 py-[8px] border border-gray-300 rounded text-[12px] bg-[#F8F9FA]   text-black",
            }),
            "\r\n                                ",
            h("p", {
              id: "last-name-error",
              className: "text-red-500 text-[10px] mt-1 hidden",
            }),
            "\r\n                            ",
          ),
          "\r\n                        ",
        ),
        "\r\n\r\n                        ",
        h(
          "div",
          {},
          "\r\n                            ",
          h(
            "label",
            {
              htmlFor: "email",
              className: "text-[11px] text-[#334C4C] font-medium merriweather",
            },
            config.copy["email_address"],
          ),
          "\r\n                            ",
          h("input", {
            id: "email",
            type: "email",
            placeholder: config.fields["email_placeholder"],
            className:
              "w-full px-2 py-[8px] border border-gray-300 rounded text-[12px] bg-[#F8F9FA]   text-black ",
          }),
          "\r\n                            ",
          h("p", {
            id: "email-error",
            className: "text-red-500 text-[10px] mt-1 hidden",
          }),
          "\r\n                        ",
        ),
        "\r\n\r\n                        ",
        h(
          "div",
          {},
          "\r\n                            ",
          h(
            "label",
            {
              htmlFor: "mobile",
              className: "text-[11px] text-[#334C4C] font-medium merriweather",
            },
            config.copy["phone_number"],
          ),
          "\r\n                            ",
          h("input", {
            id: "mobile",
            type: "tel",
            placeholder: config.fields["mobile_placeholder"],
            className:
              " w-full px-2 py-[8px] border border-gray-300  rounded-sm text-[12px]  bg-[#F8F9FA]   text-black",
          }),
          "\r\n                            ",
          h("p", {
            id: "mobile-error",
            className: "text-red-500 text-[10px] mt-1 hidden",
          }),
          "\r\n                        ",
        ),
        "\r\n\r\n                        ",
        h(
          "div",
          {},
          "\r\n                            ",
          h(
            "label",
            {
              htmlFor: "education-level",
              className: "text-[11px] text-[#334C4C] font-medium merriweather",
            },
            config.copy["education_level"],
          ),
          "\r\n                            ",
          h(
            "select",
            {
              id: "education-level",
              className:
                "w-full px-2 py-[8px] border border-gray-300 rounded text-[12px] text-gray-500 bg-[#F8F9FA]",
            },
            ...config.options["education_level"].map((option, index) =>
              h("option", { ...option.attributes, key: index }, option.label),
            ),
          ),
          "\r\n                            ",
          h("p", {
            id: "education-level-error",
            className: "text-red-500 text-[10px] mt-1 hidden",
          }),
          "\r\n                        ",
        ),
        "\r\n\r\n                        ",
        h(
          "div",
          { className: "mb-5" },
          "\r\n                            ",
          h(
            "div",
            { className: "flex items-start" },
            "\r\n                                ",
            h("input", {
              id: "terms",
              type: "checkbox",
              className: "mt-1",
              defaultChecked: true,
            }),
            "\r\n                                ",
            h(
              "label",
              {
                htmlFor: "terms",
                className: "ml-2 text-[10px] text-gray-600 merriweather",
              },
              config.copy["i_agree_to_the"],
              h(
                "a",
                {
                  href: sharedLinks.termsOfUse,
                  target: "_blank",
                },
                h("b", {}, config.copy["terms_and_conditions"]),
              ),
              config.copy["of_this_website"],
            ),
            "\r\n                            ",
          ),
          "\r\n                        ",
        ),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "university",
          id: "university",
          value: config.fields["university_value"],
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "program",
          id: "program",
          value: config.fields["program_value"],
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "utm_source",
          value: resolveValue(config.fields["utm_source_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "utm_medium",
          value: resolveValue(config.fields["utm_medium_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "utm_content",
          value: resolveValue(config.fields["utm_content_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "utm_id",
          value: resolveValue(config.fields["utm_id_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "utm_campaign",
          value: resolveValue(config.fields["utm_campaign_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "utm_keyword",
          value: resolveValue(config.fields["utm_keyword_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "utm_term",
          value: resolveValue(config.fields["utm_term_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "utm_adgroup",
          value: resolveValue(config.fields["utm_adgroup_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "gclid",
          value: resolveValue(config.fields["gclid_value"], values),
        }),
        "\r\n\r\n                        ",
        h("input", {
          type: "hidden",
          name: "page_url",
          value: resolveValue(config.fields["page_url_value"], values),
        }),
        "\r\n                        ",
        h(
          "div",
          { className: "pt-2 pb-1" },
          "\r\n                            ",
          h(
            "button",
            {
              type: "submit",
              className:
                "w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold text-sm py-2 rounded-full flex items-center justify-center gap-2 transition w-[120px] mx-auto block",
              style: {
                background: "linear-gradient(180deg, #B60649 0%, #FF286B 100%)",
              },
            },
            "\r\n                                ",
            h("span", {}, config.copy["submit"]),
            "\r\n                            ",
          ),
          "\r\n                        ",
        ),
        "\r\n                    ",
      );
    case "popup-form":
      return h(
        "form",
        { id: "popup-form", noValidate: true, className: "space-y-3" },
        "\r\n                            ",
        h(
          "div",
          {
            id: "popup-error-container",
            className:
              "text-[#ff2f00] bg-white py-2 rounded-md text-sm hidden text-center font-medium",
          },
          "\r\n                            ",
        ),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "csrf_token",
          value: resolveValue(config.fields["csrf_token_value"], values),
        }),
        "\r\n                            ",
        h(
          "div",
          { className: "grid grid-cols-2 gap-4" },
          "\r\n                                ",
          h(
            "div",
            {},
            "\r\n                                    ",
            h(
              "label",
              { className: "mb-1 block text-xs font-semibold text-gray-700" },
              config.copy["first_name"],
            ),
            "\r\n                                    ",
            h("input", {
              id: "popup-first-name",
              type: "text",
              placeholder: config.fields["popup_first_name_placeholder"],
              className:
                "w-full rounded-lg border border-gray-300 bg-[#F8F9FA] px-3 py-2.5 text-sm text-gray-900 transition focus:border-[#B60649] focus:outline-none focus:ring-2 focus:ring-[#B60649]/20",
            }),
            "\r\n                                    ",
            h("p", {
              id: "popup-first-name-error",
              className: "text-red-500 text-[10px] mt-1 hidden",
            }),
            "\r\n                                ",
          ),
          "\r\n                                ",
          h(
            "div",
            {},
            "\r\n                                    ",
            h(
              "label",
              { className: "mb-1 block text-xs font-semibold text-gray-700" },
              config.copy["last_name"],
            ),
            "\r\n                                    ",
            h("input", {
              id: "popup-last-name",
              type: "text",
              placeholder: config.fields["popup_last_name_placeholder"],
              className:
                "w-full rounded-lg border border-gray-300 bg-[#F8F9FA] px-3 py-2.5 text-sm text-gray-900 transition focus:border-[#B60649] focus:outline-none focus:ring-2 focus:ring-[#B60649]/20",
            }),
            "\r\n                                    ",
            h("p", {
              id: "popup-last-name-error",
              className: "text-red-500 text-[10px] mt-1 hidden",
            }),
            "\r\n                                ",
          ),
          "\r\n                            ",
        ),
        "\r\n\r\n                            ",
        h(
          "div",
          {},
          "\r\n                                ",
          h(
            "label",
            { className: "mb-1 block text-xs font-semibold text-gray-700" },
            config.copy["email_address"],
          ),
          "\r\n                                ",
          h("input", {
            id: "popup-email",
            type: "email",
            placeholder: config.fields["popup_email_placeholder"],
            className:
              "w-full rounded-lg border border-gray-300 bg-[#F8F9FA] px-3 py-2.5 text-sm text-gray-900 transition focus:border-[#B60649] focus:outline-none focus:ring-2 focus:ring-[#B60649]/20",
          }),
          "\r\n                                ",
          h("p", {
            id: "popup-email-error",
            className: "text-red-500 text-[10px] mt-1 hidden",
          }),
          "\r\n                            ",
        ),
        "\r\n\r\n                            ",
        h(
          "div",
          {},
          "\r\n                                ",
          h(
            "label",
            { className: "mb-1 block text-xs font-semibold text-gray-700" },
            config.copy["phone_number"],
          ),
          "\r\n                                ",
          h("input", {
            id: "popup-mobile",
            type: "tel",
            placeholder: config.fields["popup_mobile_placeholder"],
            className:
              "w-full rounded-lg border border-gray-300 bg-[#F8F9FA] px-3 py-2.5 text-sm text-gray-900 transition focus:border-[#B60649] focus:outline-none focus:ring-2 focus:ring-[#B60649]/20",
          }),
          "\r\n                                ",
          h("p", {
            id: "popup-mobile-error",
            className: "text-red-500 text-[10px] mt-1 hidden",
          }),
          "\r\n                            ",
        ),
        "\r\n\r\n                            ",
        h(
          "div",
          {},
          "\r\n                                ",
          h(
            "label",
            { className: "mb-1 block text-xs font-semibold text-gray-700" },
            config.copy["education_level"],
          ),
          "\r\n                                ",
          h(
            "select",
            {
              id: "popup-education-level",
              className:
                "w-full rounded-lg border border-gray-300 bg-[#F8F9FA] px-3 py-2.5 text-sm text-gray-700 focus:border-[#B60649] focus:outline-none focus:ring-2 focus:ring-[#B60649]/20",
            },
            ...config.options["popup_education_level"].map((option, index) =>
              h("option", { ...option.attributes, key: index }, option.label),
            ),
          ),
          "\r\n                                ",
          h("p", {
            id: "popup-education-level-error",
            className: "text-red-500 text-[10px] mt-1 hidden",
          }),
          "\r\n                            ",
        ),
        "\r\n\r\n                            ",
        "\r\n\r\n                            ",
        h(
          "div",
          { className: "mb-5" },
          "\r\n                                ",
          h(
            "div",
            { className: "flex items-start" },
            "\r\n                                    ",
            h("input", {
              id: "popup-terms",
              type: "checkbox",
              className: "mt-1",
              defaultChecked: true,
            }),
            "\r\n                                    ",
            h(
              "label",
              {
                htmlFor: "popup-terms",
                className: "ml-2 text-[10px] text-gray-600",
              },
              config.copy["i_agree_to_the"],
              h(
                "a",
                {
                  href: sharedLinks.termsOfUse,
                  target: "_blank",
                },
                h("b", {}, config.copy["terms_and_conditions"]),
              ),
              config.copy["of_this_website"],
            ),
            "\r\n                                ",
          ),
          "\r\n                            ",
        ),
        "\r\n\r\n                            ",
        h("input", {
          type: "hidden",
          name: "university",
          id: "popup-university",
          value: config.fields["university_value"],
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "program",
          id: "popup-program",
          value: config.fields["program_value"],
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "utm_source",
          value: resolveValue(config.fields["utm_source_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "utm_medium",
          value: resolveValue(config.fields["utm_medium_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "utm_content",
          value: resolveValue(config.fields["utm_content_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "utm_id",
          value: resolveValue(config.fields["utm_id_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "utm_campaign",
          value: resolveValue(config.fields["utm_campaign_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "utm_keyword",
          value: resolveValue(config.fields["utm_keyword_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "utm_term",
          value: resolveValue(config.fields["utm_term_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "utm_adgroup",
          value: resolveValue(config.fields["utm_adgroup_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "gclid",
          value: resolveValue(config.fields["gclid_value"], values),
        }),
        "\r\n                            ",
        h("input", {
          type: "hidden",
          name: "page_url",
          value: resolveValue(config.fields["page_url_value"], values),
        }),
        "\r\n\r\n                            ",
        h(
          "div",
          { className: "pt-1 pb-1" },
          "\r\n                                ",
          h(
            "button",
            {
              type: "submit",
              className:
                "w-full rounded-lg py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg",
              style: {
                background: "linear-gradient(180deg, #B60649 0%, #FF286B 100%)",
              },
            },
            "\r\n                                    ",
            h("span", {}, config.copy["submit_application"]),
            "\r\n                                ",
          ),
          "\r\n                            ",
        ),
        "\r\n                        ",
      );
    case "admission-dialog":
      return h(
        "div",
        {
          id: "popup-modal",
          className:
            "fixed inset-0 z-[9999] flex items-center justify-center hidden bg-black/70 px-3 py-4 backdrop-blur-sm sm:p-6",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "admissionsPopupTitle",
        },
        "\r\n        ",
        h(
          "div",
          {
            className:
              "relative flex max-h-[calc(100vh-32px)] w-full max-w-xl flex-col overflow-y-auto rounded-2xl bg-white shadow-2xl md:flex-row md:overflow-hidden",
          },
          "\r\n            ",
          h(
            "button",
            {
              id: "popup-close",
              type: "button",
              "aria-label": "Close popup",
              className:
                "absolute right-3 top-3 z-30 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/95 text-gray-900 shadow-sm transition hover:bg-gray-100 sm:right-4 sm:top-4 sm:h-12 sm:w-12",
            },
            "\r\n                ",
            h(
              "svg",
              {
                className: "h-6 w-6",
                fill: "none",
                stroke: "currentColor",
                viewBox: "0 0 24 24",
              },
              "\r\n                    ",
              h("path", {
                strokeLinecap: "round",
                strokeLinejoin: "round",
                strokeWidth: "2.5",
                d: "M6 18L18 6M6 6l12 12",
              }),
              "\r\n                ",
            ),
            "\r\n            ",
          ),
          "\r\n\r\n\r\n\r\n            ",
          h(
            "div",
            {
              className:
                "relative flex min-w-0 flex-1 flex-col justify-center overflow-y-auto bg-white px-5 py-7 sm:px-8 md:px-9 lg:px-10",
            },
            "\r\n                ",
            h("img", {
              id: "popup-jaro-logo",
              src: config.images["popup_jaro_logo_src"],
              alt: config.images["popup_jaro_logo_alt"],
              className:
                "mb-5 h-8 w-auto max-w-[65%] object-contain object-left",
            }),
            "\r\n\r\n                ",
            h(
              "div",
              { id: "scholarship-offer", className: "pr-1" },
              "\r\n                    ",
              h(
                "span",
                {
                  className:
                    "mb-2 inline-block rounded-lg bg-[#1B2445] px-3 py-1 text-sm font-bold text-white",
                },
                config.copy["growwithjaro"],
              ),
              "\r\n                    ",
              h(
                "h2",
                {
                  className:
                    "mb-5 max-w-md text-3xl font-extrabold leading-[1.12] text-[#131D3B] sm:text-4xl",
                },
                config.copy["scholarship_of_up_to_15_000"],
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-base leading-7 text-gray-600 sm:text-lg" },
                config.copy["take_a_short_test_qualify_get"],
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "mt-5 mb-5 text-sm font-semibold text-gray-500" },
                config.copy["apply_by"],
                h(
                  "strong",
                  { className: "text-gray-900" },
                  config.copy["20th_october_2026"],
                ),
              ),
              "\r\n                    ",
              h(
                "button",
                {
                  id: "takeScholarshipTest",
                  type: "button",
                  className:
                    "w-full rounded-lg bg-[#B60649] px-5 py-4 text-base font-extrabold text-white transition hover:bg-[#8a053c] focus:outline-none focus:ring-4 focus:ring-purple-200 sm:py-5",
                },
                config.copy["take_the_test"],
              ),
              "\r\n                    ",
              h(
                "p",
                {
                  className: "mt-3 text-xs leading-5 text-gray-500 sm:text-sm",
                },
                config.copy["scholarship_paid_as_cashback_by_jaro"],
              ),
              "\r\n                    ",
              h(
                "p",
                {
                  className: "mt-5 text-right text-xs text-gray-500 sm:text-sm",
                },
                h(
                  "a",
                  {
                    href: sharedLinks.termsOfUse,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    className: "hover:underline",
                  },
                  config.copy["t_c_apply"],
                ),
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            h(
              "div",
              { id: "scholarship-form-panel", className: "hidden" },
              "\r\n                    ",
              h(
                "div",
                { id: "popup-form-body", className: "p-0" },
                "\r\n                        ",
                h(
                  "div",
                  { className: "mb-5 pr-10" },
                  "\r\n                            ",
                  h(
                    "h3",
                    {
                      className:
                        "text-xl font-bold tracking-tight text-gray-900 sm:text-2xl",
                    },
                    config.copy["get_the_admission_details"],
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "mt-1 text-xs font-medium text-gray-500 sm:text-sm",
                    },
                    config.copy["complete_the_form_to_explore_your"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n                        ",
                h(Forms, { config: all.forms["popup-form"], values }),
                "\r\n                    ",
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "div",
              {
                id: "popup-not-eligible-body",
                className: "hidden p-6 text-center",
              },
              "\r\n                    ",
              h(
                "svg",
                {
                  className: "mx-auto mb-3",
                  width: "60",
                  height: "60",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  xmlns: "http://www.w3.org/2000/svg",
                },
                "\r\n                        ",
                h("path", {
                  d: "M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z",
                  fill: "#B60649",
                }),
                "\r\n                        ",
                h("path", {
                  d: "M8 12.5L10.8 15.3L16.5 9.5",
                  stroke: "white",
                  strokeWidth: "2",
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                }),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "h4",
                { className: "text-[18px] font-semibold text-gray-800 mb-2" },
                config.copy["thank_you_for_getting_in_touch"],
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm text-gray-600" },
                config.copy["your_enquiry_has_been_sent_to"],
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm text-gray-600 mt-1" },
                config.copy["you_can_expect_them_to_contact"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "div",
              { id: "popup-otp-form-body", className: "hidden p-6" },
              "\r\n                    ",
              h(OtpDialog, { config: all.otp["popup-otp-form"], values }),
              "\r\n                ",
            ),
            "\r\n            ",
          ),
          "\r\n        ",
        ),
        "\r\n    ",
      );
    case "bvF":
      return h(
        "form",
        { id: "bvF", noValidate: true },
        "\r\n                        ",
        h("input", {
          className: "bv-hp",
          name: "website",
          tabIndex: "-1",
          autoComplete: "off",
          "aria-hidden": "true",
        }),
        "\r\n                        ",
        h(
          "div",
          { className: "bv-row" },
          "\r\n                            ",
          h(
            "div",
            {},
            "\r\n                                ",
            h(
              "label",
              { className: "bv-l", htmlFor: "bv_first_name" },
              config.copy["first_name"],
            ),
            "\r\n                                ",
            h("input", {
              id: "bv_first_name",
              name: "first_name",
              type: "text",
              autoComplete: "given-name",
              placeholder: config.fields["bv_first_name_placeholder"],
              required: true,
            }),
            "\r\n                            ",
          ),
          "\r\n                            ",
          h(
            "div",
            {},
            "\r\n                                ",
            h(
              "label",
              { className: "bv-l", htmlFor: "bv_last_name" },
              config.copy["last_name"],
            ),
            "\r\n                                ",
            h("input", {
              id: "bv_last_name",
              name: "last_name",
              type: "text",
              autoComplete: "family-name",
              placeholder: config.fields["bv_last_name_placeholder"],
              required: true,
            }),
            "\r\n                            ",
          ),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h(
          "div",
          {},
          "\r\n                            ",
          h(
            "label",
            { className: "bv-l", htmlFor: "bv_email" },
            config.copy["email_address"],
          ),
          "\r\n                            ",
          h("input", {
            id: "bv_email",
            name: "email",
            type: "email",
            autoComplete: "email",
            placeholder: config.fields["bv_email_placeholder"],
            required: true,
          }),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h(
          "div",
          {},
          "\r\n                            ",
          h(
            "label",
            { className: "bv-l", htmlFor: "bv_phone" },
            config.copy["phone_number"],
          ),
          "\r\n                            ",
          h("input", {
            id: "bv_phone",
            name: "phone",
            type: "tel",
            autoComplete: "tel",
            placeholder: config.fields["bv_phone_placeholder"],
            required: true,
          }),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h(
          "div",
          {},
          "\r\n                            ",
          h(
            "label",
            { className: "bv-l", htmlFor: "bv_education" },
            config.copy["education_level"],
          ),
          "\r\n                            ",
          h(
            "select",
            {
              id: "bv_education",
              name: "education",
              className: "bv-select",
              required: true,
            },
            ...config.options["education"].map((option, index) =>
              h("option", { ...option.attributes, key: index }, option.label),
            ),
          ),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h(
          "label",
          { className: "bv-cons" },
          "\r\n                            ",
          h("input", {
            type: "checkbox",
            name: "terms",
            id: "bv_terms",
            defaultChecked: true,
          }),
          "\r\n                            ",
          h(
            "span",
            {},
            config.copy["i_agree_to_the"],
            h(
              "a",
              {
                href: sharedLinks.termsOfUse,
                target: "_blank",
                rel: "noopener",
              },
              h("b", {}, config.copy["terms_and_conditions"]),
            ),
            config.copy["of_this_website"],
          ),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h("p", { className: "bv-err", id: "bvErr", role: "alert" }),
        "\r\n                        ",
        h(
          "button",
          { className: "bv-btn", type: "submit" },
          config.copy["check_if_i_qualify"],
          h(
            "svg",
            {
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "2.2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
            },
            "\r\n                                ",
            h("path", { d: "M5 12h14M13 6l6 6-6 6" }),
            "\r\n                            ",
          ),
          "\r\n                        ",
        ),
        "\r\n                        ",
        h(
          "p",
          { className: "bv-note", style: { marginTop: "0" } },
          config.copy["this_iit_madras_certification_is_independently"],
        ),
        "\r\n                    ",
      );
    case "promotion-form":
      return h(
        "div",
        {
          className: "bv-ov",
          id: "bvForm",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "bvFormT",
        },
        "\r\n        ",
        h(
          "div",
          { className: "bv-sp" },
          "\r\n            ",
          h(
            "button",
            {
              className: "bv-sp-x",
              type: "button",
              "data-bv-close": "",
              "aria-label": "Close",
            },
            config.copy["text"],
          ),
          "\r\n            ",
          h(
            "div",
            { className: "bv-sp-side" },
            "\r\n                ",
            "\r\n                ",
            h(
              "div",
              { className: "bv-sp-top" },
              "\r\n                    ",
              h("div", {
                className: "bv-fwb",
                "data-bv-fireworks": "",
                "aria-hidden": "true",
              }),
              "\r\n                    ",
              h(
                "span",
                { className: "bv-sp-uni" },
                config.copy["amrita_vishwa_vidyapeetham_online_mba"],
              ),
              "\r\n                    ",
              h(
                "span",
                { className: "bv-kick" },
                config.copy["festive_season_limited_seats"],
              ),
              "\r\n                    ",
              h(
                "h2",
                { id: "bvFormT" },
                config.copy["upgrade_your_online_mba"],
              ),
              "\r\n                    ",
              h(
                "div",
                { className: "bv-iitm" },
                "\r\n                        ",
                h("span", {}, config.copy["with_a_certification_by"]),
                "\r\n                        ",
                h("b", {}, config.copy["iit_madras_pravartak"]),
                "\r\n                        ",
                h("em", {}, config.copy["ai_for_business_productivity"]),
                "\r\n                    ",
              ),
              "\r\n                ",
            ),
            "\r\n                ",
            "\r\n                ",
            h(
              "div",
              { className: "bv-sp-bd", id: "bvBody" },
              "\r\n                    ",
              h(Forms, { config: all.forms["bvF"], values }),
              "\r\n                ",
            ),
            "\r\n            ",
          ),
          "\r\n        ",
        ),
        "\r\n    ",
      );
    case "promotion-dialog":
      return h(
        "div",
        {
          className: "bv-ov",
          id: "bvPop",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "bvPopT",
        },
        "\r\n        ",
        h(
          "div",
          { className: "bv-sp" },
          "\r\n            ",
          h(
            "button",
            {
              className: "bv-sp-x",
              type: "button",
              "data-bv-close": "",
              "aria-label": "Close",
            },
            config.copy["text"],
          ),
          "\r\n            ",
          h(
            "div",
            { className: "bv-sp-side" },
            "\r\n                ",
            "\r\n                ",
            h(
              "div",
              { className: "bv-sp-top" },
              "\r\n                    ",
              h("div", {
                className: "bv-fwb",
                "data-bv-fireworks": "",
                "aria-hidden": "true",
              }),
              "\r\n                    ",
              h(
                "span",
                { className: "bv-sp-uni" },
                config.copy["amrita_vishwa_vidyapeetham_online_mba"],
              ),
              "\r\n                    ",
              h(
                "span",
                { className: "bv-kick" },
                config.copy["festive_season_limited_seats"],
              ),
              "\r\n                    ",
              h(
                "div",
                { className: "bv-iitm" },
                "\r\n                        ",
                h("span", {}, config.copy["certification_by"]),
                "\r\n                        ",
                h("b", {}, config.copy["iit_madras_pravartak"]),
                "\r\n                        ",
                h("em", {}, config.copy["ai_for_business_productivity"]),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "h2",
                { id: "bvPopT" },
                config.copy["an_ordinary_online_mba_won_t_cut"],
                h("span", {}, config.copy["upgrade_yours"]),
              ),
              "\r\n                ",
            ),
            "\r\n                ",
            "\r\n                ",
            h(
              "div",
              { className: "bv-sp-bd" },
              "\r\n                    ",
              h(
                "p",
                { className: "bv-lead" },
                "\r\n                        ",
                h(
                  "b",
                  {},
                  config.copy["still_settling_for_one_credential_get"],
                ),
                config.copy["for_learners_selected_this_festive_season"],
              ),
              "\r\n                    ",
              h(
                "div",
                { className: "bv-eq" },
                "\r\n                        ",
                h(
                  "span",
                  { className: "bv-eq-a" },
                  config.copy["amrita_vishwa_online_mba"],
                ),
                "\r\n                        ",
                h("i", {}, config.copy["text_2"]),
                "\r\n                        ",
                h(
                  "span",
                  { className: "bv-eq-b" },
                  config.copy["ai_for_business_productivity_2"],
                  h("small", {}, config.copy["iit_madras_pravartak_2"]),
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "ul",
                { className: "bv-pts" },
                "\r\n                        ",
                h("li", {}, config.copy["add_the_iit_madras_pravartak_name"]),
                "\r\n                        ",
                h(
                  "li",
                  {},
                  config.copy["reserved_for_selected_learners_of_the"],
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "button",
                {
                  className: "bv-btn",
                  type: "button",
                  "data-bv-form-open": "",
                },
                config.copy["upgrade_my_mba"],
                h(
                  "svg",
                  {
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2.2",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                  },
                  "\r\n                            ",
                  h("path", { d: "M5 12h14M13 6l6 6-6 6" }),
                  "\r\n                        ",
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "button",
                { className: "bv-later", type: "button", "data-bv-close": "" },
                config.copy["i_don_t_want_to_upgrade_myself"],
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "bv-note" },
                config.copy["this_iit_madras_certification_is_independently"],
              ),
              "\r\n                    ",
              h(
                "a",
                {
                  className: "bv-tc",
                  href: sharedLinks.termsOfUse,
                  target: "_blank",
                  rel: "noopener",
                },
                config.copy["t_c_apply"],
              ),
              "\r\n                ",
            ),
            "\r\n            ",
          ),
          "\r\n        ",
        ),
        "\r\n    ",
      );
    default:
      throw new Error("Unknown Forms variant");
  }
}
