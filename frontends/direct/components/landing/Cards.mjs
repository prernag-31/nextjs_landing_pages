import { createElement as h } from "react";
import { resolveValue } from "./values.mjs";

// Native React markup retains the existing CSS and runtime form/slider anchors.
export default function Cards({ config, values = {}, all }) {
  switch (config.variant) {
    case "highlights":
      return h(
        "section",
        {
          className: "py-12",
          style: {
            background: "linear-gradient(180deg, #B60649 0%, #D10946 50%)",
          },
        },
        "\r\n        ",
        h(
          "div",
          { className: "max-w-[1280px] w-[90%] mx-auto px-4" },
          "\r\n            ",
          "\r\n            ",
          h(
            "h2",
            {
              className: "text-[27px] font-[700] text-center text-white mb-10",
            },
            config.copy["programme_highlights"],
          ),
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "div",
            {
              className:
                "grid grid-cols-2 md:grid-cols-4 gap-6 justify-items-center",
            },
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "div",
              {
                className:
                  "bg-white/10 backdrop-blur-md text-white rounded-xl p-5 w-full w-full text-center shadow-md",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-white w-[60px] h-[60px] rounded-full flex items-center justify-center mx-auto mb-3",
                },
                "\r\n                        ",
                h(
                  "span",
                  { className: "text-pink-600 font-bold" },
                  "\r\n                            ",
                  h(
                    "svg",
                    {
                      width: "35",
                      height: "35",
                      viewBox: "0 0 35 35",
                      fill: "none",
                      xmlns: "http://www.w3.org/2000/svg",
                    },
                    "\r\n                                ",
                    h("path", {
                      d: "M31.2376 15.9284C31.4986 15.8132 31.7202 15.624 31.8748 15.3842C32.0293 15.1443 32.1102 14.8644 32.1072 14.5791C32.1043 14.2937 32.0177 14.0155 31.8582 13.7789C31.6987 13.5423 31.4733 13.3577 31.2099 13.248L18.7105 7.55465C18.3305 7.38132 17.9177 7.29163 17.5001 7.29163C17.0824 7.29163 16.6696 7.38132 16.2897 7.55465L3.79174 13.2421C3.53211 13.3559 3.31124 13.5428 3.15615 13.78C3.00105 14.0172 2.91846 14.2945 2.91846 14.578C2.91846 14.8614 3.00105 15.1387 3.15615 15.376C3.31124 15.6132 3.53211 15.8001 3.79174 15.9138L16.2897 21.613C16.6696 21.7863 17.0824 21.876 17.5001 21.876C17.9177 21.876 18.3305 21.7863 18.7105 21.613L31.2376 15.9284Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M32.0833 14.5834V23.3334",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M8.75 18.2291V23.3333C8.75 24.4936 9.67187 25.6064 11.3128 26.4269C12.9538 27.2474 15.1794 27.7083 17.5 27.7083C19.8206 27.7083 22.0462 27.2474 23.6872 26.4269C25.3281 25.6064 26.25 24.4936 26.25 23.3333V18.2291",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n\r\n                        ",
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm font-medium" },
                config.copy["seven_future_ready_specialisations"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "div",
              {
                className:
                  "bg-white/10 backdrop-blur-md text-white rounded-xl p-5 w-full w-full text-center shadow-md",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-white w-[60px] h-[60px] rounded-full flex items-center justify-center mx-auto mb-3",
                },
                "\r\n                        ",
                h(
                  "span",
                  { className: "text-pink-600 font-bold" },
                  h(
                    "svg",
                    {
                      width: "35",
                      height: "35",
                      viewBox: "0 0 35 35",
                      fill: "none",
                      xmlns: "http://www.w3.org/2000/svg",
                    },
                    "\r\n                                ",
                    h("path", {
                      d: "M23.3332 30.625V27.7083C23.3332 26.1612 22.7186 24.6775 21.6246 23.5835C20.5307 22.4896 19.0469 21.875 17.4998 21.875H8.74984C7.20274 21.875 5.71901 22.4896 4.62505 23.5835C3.53109 24.6775 2.9165 26.1612 2.9165 27.7083V30.625",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M23.3335 4.56152C24.5844 4.88581 25.6922 5.61628 26.483 6.63828C27.2739 7.66028 27.703 8.91595 27.703 10.2082C27.703 11.5004 27.2739 12.7561 26.483 13.7781C25.6922 14.8001 24.5844 15.5306 23.3335 15.8549",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M32.0835 30.6249V27.7082C32.0825 26.4157 31.6523 25.1602 30.8605 24.1387C30.0686 23.1172 28.9599 22.3876 27.7085 22.0645",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M13.1248 16.0417C16.3465 16.0417 18.9582 13.43 18.9582 10.2083C18.9582 6.98667 16.3465 4.375 13.1248 4.375C9.90318 4.375 7.2915 6.98667 7.2915 10.2083C7.2915 13.43 9.90318 16.0417 13.1248 16.0417Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                        ",
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm font-medium" },
                config.copy["world_class_faculty"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "div",
              {
                className:
                  "bg-white/10 backdrop-blur-md text-white rounded-xl p-5 w-full w-full text-center shadow-md mx-auto",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-white w-[60px] h-[60px] rounded-full flex items-center justify-center mx-auto mb-3",
                },
                "\r\n                        ",
                h(
                  "span",
                  { className: "text-pink-600 font-bold" },
                  "\r\n                            ",
                  h(
                    "svg",
                    {
                      width: "35",
                      height: "35",
                      viewBox: "0 0 35 35",
                      fill: "none",
                      xmlns: "http://www.w3.org/2000/svg",
                    },
                    "\r\n                                ",
                    h("path", {
                      d: "M17.5001 32.0834C25.5542 32.0834 32.0834 25.5542 32.0834 17.5001C32.0834 9.44593 25.5542 2.91675 17.5001 2.91675C9.44593 2.91675 2.91675 9.44593 2.91675 17.5001C2.91675 25.5542 9.44593 32.0834 17.5001 32.0834Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M17.5 26.25C22.3325 26.25 26.25 22.3325 26.25 17.5C26.25 12.6675 22.3325 8.75 17.5 8.75C12.6675 8.75 8.75 12.6675 8.75 17.5C8.75 22.3325 12.6675 26.25 17.5 26.25Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M17.4999 20.4166C19.1107 20.4166 20.4166 19.1107 20.4166 17.4999C20.4166 15.8891 19.1107 14.5833 17.4999 14.5833C15.8891 14.5833 14.5833 15.8891 14.5833 17.4999C14.5833 19.1107 15.8891 20.4166 17.4999 20.4166Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                        ",
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm font-medium" },
                config.copy["learning_support_from_industry_experts"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "div",
              {
                className:
                  "bg-white/10 backdrop-blur-md text-white rounded-xl p-5 w-full w-full text-center shadow-md",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-white w-[60px] h-[60px] rounded-full flex items-center justify-center mx-auto mb-3",
                },
                "\r\n                        ",
                h(
                  "span",
                  { className: "text-pink-600 font-bold" },
                  h(
                    "svg",
                    {
                      width: "35",
                      height: "35",
                      viewBox: "0 0 35 35",
                      fill: "none",
                      xmlns: "http://www.w3.org/2000/svg",
                    },
                    "\r\n                                ",
                    h("path", {
                      d: "M17.5 10.2084V30.625",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M4.37484 26.25C3.98806 26.25 3.61713 26.0964 3.34364 25.8229C3.07015 25.5494 2.9165 25.1784 2.9165 24.7917V5.83333C2.9165 5.44656 3.07015 5.07563 3.34364 4.80214C3.61713 4.52865 3.98806 4.375 4.37484 4.375H11.6665C13.2136 4.375 14.6973 4.98958 15.7913 6.08354C16.8853 7.17751 17.4998 8.66124 17.4998 10.2083C17.4998 8.66124 18.1144 7.17751 19.2084 6.08354C20.3023 4.98958 21.7861 4.375 23.3332 4.375H30.6248C31.0116 4.375 31.3825 4.52865 31.656 4.80214C31.9295 5.07563 32.0832 5.44656 32.0832 5.83333V24.7917C32.0832 25.1784 31.9295 25.5494 31.656 25.8229C31.3825 26.0964 31.0116 26.25 30.6248 26.25H21.8748C20.7145 26.25 19.6017 26.7109 18.7812 27.5314C17.9608 28.3519 17.4998 29.4647 17.4998 30.625C17.4998 29.4647 17.0389 28.3519 16.2184 27.5314C15.398 26.7109 14.2852 26.25 13.1248 26.25H4.37484Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                        ",
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm font-medium" },
                config.copy["case_study_approach_in_problem_solving"],
              ),
              "\r\n                ",
            ),
            "\r\n            ",
          ),
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "div",
            {
              className:
                "grid grid-cols-2 md:grid-cols-3 gap-6 justify-center mt-6 md:mt-8 max-w-[720px] mx-auto",
            },
            "\r\n                ",
            h(
              "div",
              {
                className:
                  "bg-white/10 backdrop-blur-md text-white rounded-xl p-5 w-full w-full text-center shadow-md",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-white w-[60px] h-[60px] rounded-full flex items-center justify-center mx-auto mb-3",
                },
                "\r\n                        ",
                h(
                  "span",
                  { className: "text-pink-600 font-bold" },
                  h(
                    "svg",
                    {
                      width: "35",
                      height: "35",
                      viewBox: "0 0 35 35",
                      fill: "none",
                      xmlns: "http://www.w3.org/2000/svg",
                    },
                    "\r\n                                ",
                    h("path", {
                      d: "M22.5705 18.7974L24.7799 31.2311C24.8046 31.3775 24.7841 31.528 24.721 31.6624C24.6579 31.7968 24.5553 31.9088 24.4269 31.9833C24.2984 32.0578 24.1503 32.0914 24.0023 32.0794C23.8543 32.0675 23.7135 32.0107 23.5986 31.9165L18.3778 27.998C18.1258 27.8097 17.8196 27.708 17.505 27.708C17.1904 27.708 16.8842 27.8097 16.6322 27.998L11.4026 31.9151C11.2878 32.009 11.1472 32.0658 10.9994 32.0777C10.8515 32.0897 10.7036 32.0563 10.5752 31.982C10.4469 31.9076 10.3442 31.796 10.281 31.6618C10.2178 31.5277 10.197 31.3774 10.2213 31.2311L12.4293 18.7974",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M17.5 20.4166C22.3325 20.4166 26.25 16.4991 26.25 11.6666C26.25 6.83413 22.3325 2.91663 17.5 2.91663C12.6675 2.91663 8.75 6.83413 8.75 11.6666C8.75 16.4991 12.6675 20.4166 17.5 20.4166Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                        ",
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm font-medium" },
                config.copy["job_relevant_industry_certifications"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            h(
              "div",
              {
                className:
                  "bg-white/10 backdrop-blur-md text-white rounded-xl p-5 w-full w-full text-center shadow-md mx-auto",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-white w-[60px] h-[60px] rounded-full flex items-center justify-center mx-auto mb-3",
                },
                "\r\n                        ",
                h(
                  "span",
                  { className: "text-pink-600 font-bold" },
                  h(
                    "svg",
                    {
                      width: "35",
                      height: "35",
                      viewBox: "0 0 35 35",
                      fill: "none",
                      xmlns: "http://www.w3.org/2000/svg",
                    },
                    "\r\n                                ",
                    h("path", {
                      d: "M23.3332 29.1667V5.83341C23.3332 5.05987 23.0259 4.318 22.4789 3.77102C21.9319 3.22404 21.1901 2.91675 20.4165 2.91675H14.5832C13.8096 2.91675 13.0678 3.22404 12.5208 3.77102C11.9738 4.318 11.6665 5.05987 11.6665 5.83341V29.1667",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M29.1665 8.75H5.83317C4.22234 8.75 2.9165 10.0558 2.9165 11.6667V26.25C2.9165 27.8608 4.22234 29.1667 5.83317 29.1667H29.1665C30.7773 29.1667 32.0832 27.8608 32.0832 26.25V11.6667C32.0832 10.0558 30.7773 8.75 29.1665 8.75Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                        ",
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm font-medium" },
                config.copy["360_placement_assistance"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            h(
              "div",
              {
                className:
                  "bg-white/10 backdrop-blur-md text-white rounded-xl p-5 w-full w-full text-center shadow-md mx-auto",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-white w-[60px] h-[60px] rounded-full flex items-center justify-center mx-auto mb-3",
                },
                "\r\n                        ",
                h(
                  "span",
                  { className: "text-pink-600 font-bold" },
                  h(
                    "svg",
                    {
                      width: "35",
                      height: "35",
                      viewBox: "0 0 35 35",
                      fill: "none",
                      xmlns: "http://www.w3.org/2000/svg",
                    },
                    "\r\n                                ",
                    h("path", {
                      d: "M23.3332 30.625V27.7083C23.3332 26.1612 22.7186 24.6775 21.6246 23.5835C20.5307 22.4896 19.0469 21.875 17.4998 21.875H8.74984C7.20274 21.875 5.71901 22.4896 4.62505 23.5835C3.53109 24.6775 2.9165 26.1612 2.9165 27.7083V30.625",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M23.3335 4.56152C24.5844 4.88581 25.6922 5.61628 26.483 6.63828C27.2739 7.66028 27.703 8.91595 27.703 10.2082C27.703 11.5004 27.2739 12.7561 26.483 13.7781C25.6922 14.8001 24.5844 15.5306 23.3335 15.8549",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M32.0835 30.6249V27.7082C32.0825 26.4157 31.6523 25.1602 30.8605 24.1387C30.0686 23.1172 28.9599 22.3876 27.7085 22.0645",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M13.1248 16.0417C16.3465 16.0417 18.9582 13.43 18.9582 10.2083C18.9582 6.98667 16.3465 4.375 13.1248 4.375C9.90318 4.375 7.2915 6.98667 7.2915 10.2083C7.2915 13.43 9.90318 16.0417 13.1248 16.0417Z",
                      stroke: "#B60649",
                      strokeWidth: "2.91667",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                        ",
                ),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "p",
                { className: "text-sm font-medium" },
                config.copy["dedicated_course_mentors"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n            ",
          ),
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "div",
            { className: "text-center mt-10" },
            "\r\n                ",
            h(
              "a",
              {
                href: "#",
                className:
                  "inline-flex items-center gap-3 bg-white text-[#FF286B] font-semibold text-sm px-8 py-3 rounded-full shadow-lg hover:scale-105 transition scroll-to-form ",
              },
              config.copy["download_brochure"],
              h(
                "svg",
                {
                  width: "18",
                  height: "18",
                  viewBox: "0 0 24 24",
                  fill: "none",
                  xmlns: "http://www.w3.org/2000/svg",
                },
                "\r\n                        ",
                h("path", {
                  d: "M5 12H19M19 12L13 6M19 12L13 18",
                  stroke: "#FF286B",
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
          "\r\n        ",
        ),
        "\r\n    ",
      );
    case "careers":
      return h(
        "section",
        { className: "py-12 bg-white" },
        "\r\n        ",
        h(
          "div",
          { className: "max-w-6xl mx-auto px-4" },
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "h2",
            { className: "text-[27px] font-[700] text-center mb-10" },
            config.copy["career_prospects"],
          ),
          "\r\n\r\n            ",
          h(
            "div",
            { className: "flex min-w-0 items-center gap-2 sm:gap-4" },
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "button",
              {
                type: "button",
                "aria-label": "Previous career prospect",
                className:
                  "career-prev flex h-8 w-8 shrink-0 items-center justify-center text-gray-500 hover:bg-gray-100",
              },
              "\r\n                    ",
              h(
                "svg",
                {
                  width: "24",
                  height: "24",
                  viewBox: "0 0 60 60",
                  fill: "none",
                  xmlns: "http://www.w3.org/2000/svg",
                },
                "\r\n                        ",
                h("path", {
                  d: "M38.625 53.75L42.5 49.875L22.625 30L42.5 10.125L38.625 6.25L15 30L38.625 53.75Z",
                  fill: "#747474",
                }),
                "\r\n                    ",
              ),
              "\r\n\r\n                ",
            ),
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "div",
              { className: "swiper career-swiper min-w-0 flex-1" },
              "\r\n                    ",
              h(
                "div",
                { className: "swiper-wrapper" },
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src"],
                      alt: config.images["img_alt"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["product_manager"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src_2"],
                      alt: config.images["img_alt_2"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["relationship_manager"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src_3"],
                      alt: config.images["img_alt_3"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["engineering_manager"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src_4"],
                      alt: config.images["img_alt_4"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["team_manager"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src_5"],
                      alt: config.images["img_alt_5"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["startup_founder_ceo"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src_6"],
                      alt: config.images["img_alt_6"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["territory_manager"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src_7"],
                      alt: config.images["img_alt_7"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["sales_manager"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src_8"],
                      alt: config.images["img_alt_8"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["business_analyst"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n                        ",
                h(
                  "div",
                  {
                    className: "swiper-slide flex flex-col items-center gap-3",
                  },
                  "\r\n                            ",
                  h(
                    "div",
                    {
                      className:
                        "w-14 h-14 rounded-full bg-[#C0154C] flex items-center justify-center shadow-md",
                    },
                    "\r\n                                ",
                    h("img", {
                      src: config.images["img_src_9"],
                      alt: config.images["img_alt_9"],
                      className: "w-[35px] h-[35px] object-contain",
                      loading: "lazy",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "p",
                    {
                      className:
                        "text-xs md:text-sm font-medium text-gray-800 text-center",
                    },
                    config.copy["support_executives"],
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                        ",
                "\r\n\r\n                    ",
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            "\r\n                ",
            h(
              "button",
              {
                type: "button",
                "aria-label": "Next career prospect",
                className:
                  "career-next flex h-8 w-8 shrink-0 items-center justify-center text-gray-500 hover:bg-gray-100",
              },
              "\r\n\r\n                    ",
              h(
                "svg",
                {
                  width: "24",
                  height: "24",
                  viewBox: "0 0 60 60",
                  fill: "none",
                  xmlns: "http://www.w3.org/2000/svg",
                },
                "\r\n                        ",
                h("path", {
                  d: "M21.375 6.25L17.5 10.125L37.375 30L17.5 49.875L21.375 53.75L45 30L21.375 6.25Z",
                  fill: "#747474",
                }),
                "\r\n                    ",
              ),
              "\r\n\r\n                ",
            ),
            "\r\n                ",
            "\r\n\r\n\r\n            ",
          ),
          "\r\n            ",
          h(
            "div",
            { className: "text-center mt-10" },
            "\r\n                ",
            h(
              "a",
              {
                href: "#",
                className:
                  "inline-flex items-center gap-3 text-white font-semibold text-sm px-8 py-3 rounded-full shadow-lg hover:scale-105 transition scroll-to-form",
                style: {
                  background:
                    "linear-gradient(180deg, #B60649 0%, #FF286B 100%)",
                },
              },
              config.copy["download_brochure"],
              h(
                "svg",
                {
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
          "\r\n    ",
        ),
      );
    case "pedagogy":
      return h(
        "section",
        { id: "industry-pedagogy", className: "py-14 bg-white" },
        "\r\n        ",
        h(
          "div",
          { className: "max-w-6xl mx-auto px-4 text-center" },
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "h2",
            { className: "text-[27px] font-[700] mb-10" },
            config.copy["industry_led_pedagogy"],
          ),
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "div",
            {
              className:
                "grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center",
            },
            "\r\n                ",
            "\r\n                ",
            h(
              "div",
              {
                className:
                  "flex items-center border border-[#B60649] border-2 rounded-lg max-sm:w-[280px] md:min-w-[280px] p-4 relative py-[20px]",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-[#B60649] rounded-full w-[50px] h-[50px] flex items-center justify-center text-white mr-3 absolute top-[50%] transform -translate-y-1/2 left-[-25px]",
                },
                "\r\n                        ",
                h(
                  "svg",
                  {
                    width: "30",
                    height: "30",
                    viewBox: "0 0 49 49",
                    fill: "none",
                    xmlns: "http://www.w3.org/2000/svg",
                  },
                  "\r\n                            ",
                  h("path", {
                    d: "M37.5157 38.9922C35.8459 38.9922 34.3443 40.0182 33.6975 41.531C34.7457 42.3698 36.072 42.8749 37.5157 42.8749C38.9595 42.8749 40.2858 42.3698 41.3339 41.531C40.6871 40.0182 39.1855 38.9922 37.5157 38.9922Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M37.5156 30.625C34.1384 30.625 31.3906 33.3727 31.3906 36.75C31.3906 38.1007 31.8354 39.3465 32.5789 40.3603C33.194 39.2813 34.1422 38.4396 35.2691 37.9487C34.8182 37.4263 34.5354 36.7547 34.5354 36.012C34.5354 34.3686 35.8722 33.031 37.5156 33.031C39.159 33.031 40.4959 34.3686 40.4959 36.012C40.4959 36.7547 40.2131 37.4263 39.7621 37.9487C40.889 38.4396 41.8372 39.2813 42.4523 40.3603C43.1958 39.3465 43.6406 38.1007 43.6406 36.75C43.6406 33.3727 40.8929 30.625 37.5156 30.625Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M38.9647 36.0122C38.9647 35.213 38.3149 34.5625 37.5157 34.5625C36.7164 34.5625 36.0667 35.213 36.0667 36.0122C36.0667 36.8115 36.7164 37.4613 37.5157 37.4613C38.3149 37.4613 38.9647 36.8115 38.9647 36.0122Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M29.8594 39.6316V37.5156C29.8594 36.2491 28.8291 35.2188 27.5625 35.2188H18.375C17.1084 35.2188 16.0781 36.2491 16.0781 37.5156V40.5781C16.0781 41.8447 17.1084 42.875 18.375 42.875H30.2422C30.5076 42.875 30.7536 42.7374 30.8934 42.5116C31.0332 42.2858 31.0459 42.0039 30.9271 41.7669L29.8594 39.6316ZM19.9062 39.8125C19.4834 39.8125 19.1406 39.4697 19.1406 39.0469C19.1406 38.624 19.4834 38.2812 19.9062 38.2812C20.3291 38.2812 20.6719 38.624 20.6719 39.0469C20.6719 39.4697 20.3291 39.8125 19.9062 39.8125ZM22.9688 39.8125C22.5459 39.8125 22.2031 39.4697 22.2031 39.0469C22.2031 38.624 22.5459 38.2812 22.9688 38.2812C23.3916 38.2812 23.7344 38.624 23.7344 39.0469C23.7344 39.4697 23.3916 39.8125 22.9688 39.8125ZM26.0312 39.8125C25.6084 39.8125 25.2656 39.4697 25.2656 39.0469C25.2656 38.624 25.6084 38.2812 26.0312 38.2812C26.4541 38.2812 26.7969 38.624 26.7969 39.0469C26.7969 39.4697 26.4541 39.8125 26.0312 39.8125Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M41.3438 6.125H21.4375C20.1709 6.125 19.1406 7.1553 19.1406 8.42188V14.5469C19.1406 15.8134 20.1709 16.8438 21.4375 16.8438H41.3438C42.6103 16.8438 43.6406 15.8134 43.6406 14.5469V8.42188C43.6406 7.1553 42.6103 6.125 41.3438 6.125ZM22.9688 9.1875H26.0312C26.4544 9.1875 26.7969 9.53031 26.7969 9.95312C26.7969 10.3759 26.4544 10.7188 26.0312 10.7188H22.9688C22.5456 10.7188 22.2031 10.3759 22.2031 9.95312C22.2031 9.53031 22.5456 9.1875 22.9688 9.1875ZM34.4531 13.7812H22.9688C22.5456 13.7812 22.2031 13.4384 22.2031 13.0156C22.2031 12.5928 22.5456 12.25 22.9688 12.25H34.4531C34.8763 12.25 35.2188 12.5928 35.2188 13.0156C35.2188 13.4384 34.8763 13.7812 34.4531 13.7812ZM39.8125 10.7188H29.0938C28.6706 10.7188 28.3281 10.3759 28.3281 9.95312C28.3281 9.53031 28.6706 9.1875 29.0938 9.1875H39.8125C40.2357 9.1875 40.5781 9.53031 40.5781 9.95312C40.5781 10.3759 40.2357 10.7188 39.8125 10.7188Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M41.3437 18.375H21.4375C20.1709 18.375 19.1406 19.4053 19.1406 20.6719V25.8503L18.0729 27.9857C17.954 28.2227 17.9667 28.5046 18.1066 28.7304C18.2464 28.9562 18.4924 29.0938 18.7578 29.0938H41.3437C42.6103 29.0938 43.6406 28.0634 43.6406 26.7969V20.6719C43.6406 19.4053 42.6103 18.375 41.3437 18.375ZM22.9687 21.4375H32.1562C32.5794 21.4375 32.9218 21.7803 32.9218 22.2031C32.9218 22.6259 32.5794 22.9688 32.1562 22.9688H22.9687C22.5455 22.9688 22.2031 22.6259 22.2031 22.2031C22.2031 21.7803 22.5455 21.4375 22.9687 21.4375ZM39.8125 26.0312H22.9687C22.5455 26.0312 22.2031 25.6888 22.2031 25.2656C22.2031 24.8428 22.5455 24.5 22.9687 24.5H39.8125C40.2357 24.5 40.5781 24.8428 40.5781 25.2656C40.5781 25.6888 40.2357 26.0312 39.8125 26.0312ZM39.8125 22.9688H35.2187C34.7955 22.9688 34.4531 22.6259 34.4531 22.2031C34.4531 21.7803 34.7955 21.4375 35.2187 21.4375H39.8125C40.2357 21.4375 40.5781 21.7803 40.5781 22.2031C40.5781 22.6259 40.2357 22.9688 39.8125 22.9688Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M11.4845 25.2109C9.81467 25.2109 8.3131 26.237 7.66626 27.7498C8.71442 28.5886 10.0407 29.0936 11.4845 29.0936C12.9282 29.0936 14.2545 28.5886 15.3027 27.7498C14.6559 26.237 13.1543 25.2109 11.4845 25.2109Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M9.23788 24.1675C8.78693 23.6451 8.50413 22.9735 8.50413 22.2308C8.50413 20.5874 9.84098 19.2498 11.4844 19.2498C13.1278 19.2498 14.4646 20.5874 14.4646 22.2308C14.4646 22.9735 14.1818 23.6451 13.7309 24.1675C14.8578 24.6584 15.806 25.5001 16.4211 26.579C17.1646 25.5652 17.6094 24.3194 17.6094 22.9688C17.6094 19.5915 14.8616 16.8438 11.4844 16.8438C8.1071 16.8438 5.35938 19.5915 5.35938 22.9688C5.35938 24.3194 5.8042 25.5652 6.54767 26.579C7.16278 25.5001 8.11098 24.6584 9.23788 24.1675Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M10.0354 22.231C10.0354 23.0303 10.6851 23.68 11.4844 23.68C12.2837 23.68 12.9334 23.0303 12.9334 22.231C12.9334 21.4317 12.2837 20.7812 11.4844 20.7812C10.6851 20.7812 10.0354 21.4317 10.0354 22.231Z",
                    fill: "white",
                  }),
                  "\r\n                        ",
                ),
                "\r\n\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "span",
                { className: "text-sm font-medium ml-[30px] text-left" },
                config.copy["discussion_forums"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            h(
              "div",
              {
                className:
                  "flex items-center border border-[#B60649] border-2 rounded-lg max-sm:w-[280px] md:min-w-[280px] p-4 relative py-[20px]",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-[#B60649] rounded-full w-[50px] h-[50px] flex items-center justify-center text-white mr-3 absolute top-[50%] transform -translate-y-1/2 left-[-25px]",
                },
                "\r\n                        ",
                h(
                  "svg",
                  {
                    width: "30",
                    height: "30",
                    viewBox: "0 0 52 52",
                    fill: "none",
                    xmlns: "http://www.w3.org/2000/svg",
                  },
                  "\r\n                            ",
                  h("path", {
                    d: "M8.17067 44.9213H30.2808C31.3769 44.9213 32.2738 44.0245 32.2738 42.9285V39.5857C32.2738 39.1057 31.7794 38.7843 31.3408 38.9796L29.6376 39.7374C28.169 40.3561 26.813 39.0775 27.1025 37.6944C27.527 35.4763 27.2947 34.1831 28.4183 32.7248C29.6416 31.1363 30.8651 29.5479 32.0885 27.9601C32.4351 27.5102 32.2074 28.1289 32.2738 11.1442C32.2738 10.0503 31.3871 9.16406 30.2935 9.16406H8.17075C7.07706 9.16406 6.19043 10.0503 6.19043 11.1442V42.9412C6.19043 44.0351 7.07706 44.9213 8.17067 44.9213ZM25.5261 39.2707H16.8141C16.4656 39.2707 16.1835 38.9884 16.1835 38.6399C16.1835 38.2913 16.4656 38.0093 16.8141 38.0093H25.5261C25.8747 38.0093 26.1568 38.2913 26.1568 38.6399C26.1568 38.9884 25.8747 39.2707 25.5261 39.2707ZM26.8848 32.414H16.8141C16.4656 32.414 16.1835 32.1323 16.1835 31.7835C16.1835 31.435 16.4656 31.1529 16.8141 31.1529H26.8848C27.2333 31.1529 27.5154 31.435 27.5154 31.7835C27.5154 32.1323 27.2333 32.414 26.8848 32.414ZM27.5154 24.9277C27.5154 25.2762 27.2333 25.5585 26.8848 25.5585H16.8141C16.4656 25.5585 16.1835 25.2762 16.1835 24.9277C16.1835 24.5792 16.4656 24.2972 16.8141 24.2972H26.8848C27.2333 24.2972 27.5154 24.5792 27.5154 24.9277ZM16.4305 13.7456H22.0552C22.4037 13.7456 22.6858 14.0276 22.6858 14.3764C22.6858 14.7249 22.4037 15.0069 22.0552 15.0069H16.4305C16.0819 15.0069 15.7999 14.7249 15.7999 14.3764C15.7999 14.0276 16.0819 13.7456 16.4305 13.7456ZM14.2072 17.3946H24.2778C24.6264 17.3946 24.9085 17.6766 24.9085 18.0254C24.9085 18.3739 24.6264 18.6559 24.2778 18.6559H14.2072C13.8586 18.6559 13.5766 18.3739 13.5766 18.0254C13.5766 17.6766 13.8586 17.3946 14.2072 17.3946ZM10.538 23.4424C10.538 23.1951 10.7386 22.9944 10.9862 22.9944H13.956C14.2035 22.9944 14.4042 23.1951 14.4042 23.4424V26.4122C14.4042 26.66 14.2035 26.8607 13.956 26.8607H10.9862C10.7386 26.8607 10.538 26.66 10.538 26.4122V23.4424ZM10.538 30.2987C10.538 30.0512 10.7386 29.8505 10.9862 29.8505H13.956C14.2035 29.8505 14.4042 30.0512 14.4042 30.2987V33.2682C14.4042 33.5161 14.2035 33.7168 13.956 33.7168H10.9862C10.7386 33.7168 10.538 33.5161 10.538 33.2682V30.2987ZM10.538 37.1545C10.538 36.9069 10.7386 36.7065 10.9862 36.7065H13.956C14.2035 36.7065 14.4042 36.9069 14.4042 37.1545V40.1243C14.4042 40.3722 14.2035 40.5726 13.956 40.5726H10.9862C10.7386 40.5726 10.538 40.3722 10.538 40.1243V37.1545Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M44.1505 7.07861H34.8972C34.5317 7.07861 34.2354 7.37484 34.2354 7.74028V13.4205C34.2354 13.786 34.5317 14.0822 34.8972 14.0822H36.281C36.6029 14.0822 36.859 14.3524 36.8418 14.674L36.7191 16.3365C36.6813 16.6442 37.0381 16.8407 37.2781 16.6448C39.6437 14.2177 39.5593 14.0822 39.9502 14.0822H44.1505C44.5161 14.0822 44.8124 13.786 44.8124 13.4205V7.74028C44.8124 7.37484 44.5161 7.07861 44.1505 7.07861ZM39.5709 12.9242C39.1496 12.9242 38.9051 12.6361 38.9051 12.2592C38.9051 11.3941 40.2292 11.3765 40.2292 12.2592C40.2292 12.4536 40.0105 12.9242 39.5709 12.9242ZM40.9153 9.95712C40.6556 10.2823 40.2063 10.4772 40.0426 10.8162C39.952 11.0039 39.98 11.1337 39.8455 11.2366C39.7255 11.3318 39.4417 11.3503 39.3128 11.1895C39.1829 11.0279 39.207 10.7349 39.2617 10.5378C39.4212 9.96353 39.9508 9.76902 39.9508 9.36649C39.9508 8.89045 39.1456 9.01295 38.729 9.23772C38.0705 9.58577 37.6937 8.63873 38.4235 8.28678C39.5244 7.75005 41.1733 8.0149 41.1733 9.21687C41.1733 9.35712 41.0897 9.73995 40.9153 9.95712Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M41.6516 18.0266L40.4439 19.5325C40.249 19.7755 40.288 20.1304 40.531 20.3254L43.6846 22.8544C43.9277 23.0494 44.2827 23.0104 44.4776 22.7674L45.6853 21.2618C45.8802 21.0188 45.8412 20.6636 45.5982 20.4686L42.4446 17.9395C42.2016 17.7446 41.8465 17.7836 41.6516 18.0266Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M29.108 34.1126L28.3386 37.9469C28.2377 38.4009 28.7044 38.7793 29.1333 38.5901C29.2588 38.5342 32.9273 36.9011 32.7026 37.0011C32.9848 36.8598 33.0232 36.4808 32.7909 36.2944C32.662 36.1909 29.5847 33.7189 29.7764 33.8729C29.5145 33.6632 29.1544 33.8586 29.108 34.1126Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M33.4593 35.5372C33.7217 35.7478 34.1248 35.6663 34.2918 35.4368L42.9568 24.6401C43.1586 24.3877 43.1208 24.0346 42.8684 23.833L39.7657 21.3356C39.5135 21.1334 39.1351 21.1842 38.9333 21.4236C38.048 22.5283 42.1382 17.4244 30.2809 32.2204C30.0979 32.4489 30.0943 32.8323 30.3692 33.0531C30.498 33.1567 33.6615 35.6996 33.4593 35.5372ZM37.6715 23.716C37.8895 23.4449 38.2868 23.4017 38.5584 23.6187L40.8986 25.4952C41.1702 25.7131 41.214 26.1097 40.996 26.382C40.7798 26.6514 40.3836 26.6982 40.1091 26.4794L37.7689 24.6029C37.4972 24.3846 37.4535 23.9881 37.6715 23.716Z",
                    fill: "white",
                  }),
                  "\r\n                        ",
                ),
                "\r\n\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "span",
                { className: "text-sm font-medium ml-[30px] text-left" },
                config.copy["quizzes_assignments"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            h(
              "div",
              {
                className:
                  "flex items-center border border-[#B60649] border-2 rounded-lg max-sm:w-[280px] md:min-w-[280px] p-4 relative py-[20px]",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-[#B60649] rounded-full w-[50px] h-[50px] flex items-center justify-center text-white mr-3 absolute top-[50%] transform -translate-y-1/2 left-[-25px]",
                },
                "\r\n                        ",
                h(
                  "svg",
                  {
                    width: "30",
                    height: "30",
                    viewBox: "0 0 70 70",
                    fill: "none",
                    xmlns: "http://www.w3.org/2000/svg",
                  },
                  "\r\n                            ",
                  h("path", {
                    d: "M50.3125 40.4688C50.3218 37.1518 49.075 33.9543 46.8226 31.5194C44.5703 29.0844 41.4795 27.5925 38.1719 27.3438C37.8438 27.3438 32.1562 27.3438 31.8281 27.3438C28.5205 27.5925 25.4297 29.0844 23.1774 31.5194C20.925 33.9543 19.6782 37.1518 19.6875 40.4688H16.4062L19.6875 55.7812H50.3125L53.5938 40.4688H50.3125ZM21.875 40.4688C21.8777 37.7592 22.886 35.147 24.7047 33.1384C26.5233 31.1299 29.0227 29.8678 31.7188 29.5969C31.731 30.1454 31.8805 30.6821 32.1538 31.1579C32.427 31.6337 32.8152 32.0333 33.2828 32.3203L32.0797 40.4688H21.875ZM37.9203 40.4688L36.7063 32.3203C37.1759 32.0346 37.5662 31.6355 37.8414 31.1597C38.1166 30.6838 38.2679 30.1464 38.2812 29.5969C40.9773 29.8678 43.4767 31.1299 45.2953 33.1384C47.114 35.147 48.1223 37.7592 48.125 40.4688H37.9203Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M35 25.1562C38.0203 25.1562 40.4688 22.7078 40.4688 19.6875C40.4688 16.6672 38.0203 14.2188 35 14.2188C31.9797 14.2188 29.5312 16.6672 29.5312 19.6875C29.5312 22.7078 31.9797 25.1562 35 25.1562Z",
                    fill: "white",
                  }),
                  "\r\n                        ",
                ),
                "\r\n\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "span",
                { className: "text-sm font-medium ml-[30px] text-left" },
                config.copy["mentorship_from_industry_leaders"],
              ),
              "\r\n                ",
            ),
            "\r\n            ",
          ),
          "\r\n            ",
          h(
            "div",
            {
              className:
                "grid grid-cols-1 md:grid-cols-2 md:max-w-[720px] mx-auto mt-6 gap-6 justify-items-center",
            },
            "\r\n                ",
            "\r\n                ",
            h(
              "div",
              {
                className:
                  "flex items-center border border-[#B60649] border-2 rounded-lg p-4 max-sm:w-[280px] md:min-w-[280px] relative py-[20px]",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-[#B60649] rounded-full w-[50px] h-[50px] flex items-center justify-center text-white mr-3 absolute top-[50%] transform -translate-y-1/2 left-[-25px]",
                },
                "\r\n                        ",
                h(
                  "svg",
                  {
                    width: "30",
                    height: "30",
                    viewBox: "0 0 51 51",
                    fill: "none",
                    xmlns: "http://www.w3.org/2000/svg",
                  },
                  "\r\n                            ",
                  h("path", {
                    d: "M45.6493 34.7223C45.6493 34.7138 45.6493 34.7138 45.6493 34.7053V13.3363C45.6493 11.1518 43.8813 9.38379 41.7138 9.38379H31.2843V11.0838H41.7138C42.9463 11.0838 43.9493 12.0953 43.9493 13.3363V33.8723H7.05083V13.3277C7.05083 12.0868 8.04532 11.0838 9.27783 11.0838H19.7158V9.38379H9.27783C7.11034 9.38379 5.35083 11.1518 5.35083 13.3277V37.1448C5.35083 37.4168 5.3763 37.6888 5.4273 37.9438C5.43581 37.9523 5.43581 37.9608 5.43581 37.9608C5.5888 38.7088 5.9543 39.3888 6.49831 39.9413C6.6513 40.0858 6.82131 40.2133 6.99132 40.3408C7.02531 40.3663 7.05934 40.4003 7.09332 40.4173C7.15283 40.4598 7.22079 40.4853 7.2888 40.5278C7.87531 40.8763 8.55529 41.0888 9.29479 41.0888H19.2228V44.1998H15.5763C15.1003 44.1998 14.7263 44.5823 14.7263 45.0498C14.7263 45.5258 15.1003 45.8998 15.5763 45.8998H35.4238C35.8998 45.8998 36.2738 45.5258 36.2738 45.0498C36.2738 44.5823 35.8998 44.1998 35.4238 44.1998H31.7773V41.0888H41.7053C43.3458 41.0888 44.7568 40.0858 45.3433 38.6578C45.3603 38.6323 45.3603 38.6068 45.3688 38.5813C45.5473 38.1393 45.6493 37.6548 45.6493 37.1533V34.7223ZM26.1163 38.3263H24.8838C24.4163 38.3263 24.0338 37.9523 24.0338 37.4763C24.0338 37.0088 24.4163 36.6263 24.8838 36.6263H26.1163C26.5838 36.6263 26.9663 37.0088 26.9663 37.4763C26.9663 37.9523 26.5838 38.3263 26.1163 38.3263Z",
                    fill: "white",
                  }),
                  "\r\n                            ",
                  h("path", {
                    d: "M30.4597 6.80861C30.9357 6.80861 31.3097 6.4261 31.3097 5.95861C31.3097 5.48261 30.9357 5.10861 30.4597 5.10861H28.7427L28.7342 5.1001H22.2657C22.2572 5.1001 22.2572 5.10861 22.2487 5.10861H20.5317C20.0642 5.10861 19.6817 5.48261 19.6817 5.95861C19.6817 6.4261 20.0642 6.80861 20.5317 6.80861H21.4157V13.5491C17.3187 15.1981 14.6072 19.1761 14.6072 23.6471C14.6072 27.0301 16.1457 30.1666 18.8317 32.2491C18.9847 32.3596 19.1632 32.4276 19.3502 32.4276H31.6412C31.8282 32.4276 32.0152 32.3596 32.1597 32.2491C34.8457 30.1666 36.3927 27.0301 36.3927 23.6471C36.3927 19.1846 33.6812 15.1981 29.5842 13.5491V6.80861H30.4597ZM34.6162 22.5421H16.3752C16.7917 19.0911 19.1207 16.1331 22.4527 14.9686C22.8352 14.8836 23.1157 14.5436 23.1157 14.1441V6.80861H27.8842V14.1441C27.8842 14.5351 28.1477 14.8666 28.5217 14.9601C31.8622 16.1246 34.1997 19.0911 34.6162 22.5421Z",
                    fill: "white",
                  }),
                  "\r\n                        ",
                ),
                "\r\n\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "span",
                { className: "text-sm font-medium ml-[30px] text-left" },
                config.copy["online_practical_virtual_labs"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n                ",
            h(
              "div",
              {
                className:
                  "flex items-center border border-[#B60649] border-2 rounded-lg p-4 max-sm:w-[280px] md:min-w-[280px] relative py-[20px]",
              },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "bg-[#B60649] rounded-full w-[50px] h-[50px] flex items-center justify-center text-white mr-3 absolute top-[50%] transform -translate-y-1/2 left-[-25px]",
                },
                "\r\n                        ",
                h(
                  "svg",
                  {
                    width: "30",
                    height: "30",
                    viewBox: "0 0 41 41",
                    fill: "none",
                    xmlns: "http://www.w3.org/2000/svg",
                  },
                  "\r\n                            ",
                  h(
                    "g",
                    { clipPath: "url(#clip0_6561_54)" },
                    "\r\n                                ",
                    h("path", {
                      d: "M39.677 35.6909C37.9249 33.9563 35.1039 33.9563 33.3605 35.7084C32.537 36.5407 32.064 37.662 32.064 38.836V40.0362H40.9999V38.836C40.9999 37.6533 40.518 36.5144 39.677 35.6909Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M20.5002 34.377C18.0472 34.3945 16.0585 36.3744 16.0322 38.8361V40.0364H24.9681V38.8361C24.9506 36.3744 22.9532 34.3857 20.5002 34.377Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M36.5321 26.7725C35.0078 26.7725 33.7725 28.0077 33.7725 29.5321C33.7637 31.0564 34.999 32.2917 36.5321 32.2917C38.0565 32.2917 39.2917 31.0564 39.2917 29.5321C39.2917 28.0077 38.0565 26.7725 36.5321 26.7725Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M4.46795 34.377C2.01496 34.3945 0.0262821 36.3744 0 38.8361V40.0364H8.9359V38.8361C8.91838 36.3744 6.9297 34.3857 4.46795 34.377Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M21.201 19.0107H19.7993V22.515H21.201V19.0107Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M36.9962 0.963867H4.05606C2.54046 0.963867 1.31396 2.23417 1.31396 3.74976V5.95746H39.7734V3.74976C39.7558 2.21664 38.5206 0.981389 36.9962 0.963867Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M15.5062 20.938H14.1045V22.5149H15.5062V20.938Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M26.8954 17.6089H25.4937V22.5149H26.8954V17.6089Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M20.4998 32.2917C22.0239 32.2917 23.2595 31.0562 23.2595 29.5321C23.2595 28.008 22.0239 26.7725 20.4998 26.7725C18.9758 26.7725 17.7402 28.008 17.7402 29.5321C17.7402 31.0562 18.9758 32.2917 20.4998 32.2917Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M3.85449 7.35889V25.4147C4.06475 25.3796 4.26624 25.3621 4.4765 25.3709C6.7718 25.3709 8.63783 27.2369 8.63783 29.5322C8.63783 29.9176 8.58526 30.2944 8.48013 30.6623H16.4962C16.391 30.2944 16.3385 29.9176 16.3385 29.5322C16.3385 27.2281 18.2045 25.3709 20.4998 25.3621C22.8039 25.3621 24.6611 27.2281 24.6699 29.5234C24.6699 29.9089 24.6173 30.2856 24.5122 30.6535H32.5282C32.4231 30.2856 32.3705 29.9089 32.3705 29.5234C32.3618 27.2369 34.219 25.3709 36.5231 25.3709C36.7333 25.3709 36.9436 25.3884 37.1451 25.4147V7.35889H3.85449ZM16.9079 23.3033C16.9079 23.6888 16.5925 24.0042 16.2071 24.0042H13.4036C13.0182 24.0042 12.7028 23.6888 12.7028 23.3033V20.2371C12.7028 19.8516 13.0182 19.5362 13.4036 19.5362H16.2071C16.5925 19.5362 16.9079 19.8516 16.9079 20.2371V23.3033ZM22.6024 23.2157C22.6024 23.6012 22.287 23.9166 21.9015 23.9166H19.0981C18.7126 23.9166 18.3972 23.6012 18.3972 23.2157V18.3097C18.3972 17.9243 18.7126 17.6089 19.0981 17.6089H21.9015C22.287 17.6089 22.6024 17.9243 22.6024 18.3097V23.2157ZM28.2968 23.2157C28.2968 23.6012 27.9814 23.9166 27.5959 23.9166H24.7925C24.4071 23.9166 24.0917 23.6012 24.0917 23.2157V16.908C24.0917 16.5226 24.4071 16.2072 24.7925 16.2072H27.5959C27.9814 16.2072 28.2968 16.5226 28.2968 16.908V23.2157ZM29.4357 10.0835L29.1203 14.2185C29.094 14.5865 28.7874 14.8668 28.4194 14.8668C28.4019 14.8668 28.3844 14.8668 28.3669 14.8668C27.9814 14.8405 27.6923 14.4988 27.7186 14.1134L27.9113 11.5553L21.9979 16.1546C21.7438 16.3561 21.3846 16.3473 21.1306 16.1546L16.8729 12.7905L12.7466 16.7503C12.4662 17.0219 12.0194 17.0132 11.7566 16.7328C11.485 16.4525 11.4938 16.0057 11.7741 15.7429L16.3385 11.3625C16.5925 11.1172 16.9868 11.0997 17.2583 11.3187L21.5774 14.7179L26.8688 10.6091L24.2318 10.4164C23.8464 10.3901 23.5573 10.0484 23.5836 9.66295C23.6098 9.27748 23.9427 8.99713 24.3282 9.01466L28.7874 9.33004C29.1729 9.35632 29.462 9.68923 29.4357 10.0835Z",
                      fill: "white",
                    }),
                    "\r\n                                ",
                    h("path", {
                      d: "M4.46811 26.7725C2.94375 26.7725 1.7085 28.0077 1.7085 29.5321C1.7085 31.0564 2.94375 32.2917 4.46811 32.2917C5.99247 32.2917 7.22773 31.0564 7.22773 29.5321C7.22773 28.0077 6.00123 26.7725 4.46811 26.7725Z",
                      fill: "white",
                    }),
                    "\r\n                            ",
                  ),
                  "\r\n                            ",
                  h(
                    "defs",
                    {},
                    "\r\n                                ",
                    h(
                      "clippath",
                      { id: "clip0_6561_54" },
                      "\r\n                                    ",
                      h("rect", { width: "41", height: "41", fill: "white" }),
                      "\r\n                                ",
                    ),
                    "\r\n                            ",
                  ),
                  "\r\n                        ",
                ),
                "\r\n\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "span",
                { className: "text-sm font-medium ml-[30px] text-left" },
                config.copy["industry_ready_training"],
              ),
              "\r\n                ",
            ),
            "\r\n\r\n\r\n\r\n            ",
          ),
          "\r\n            ",
          "\r\n            ",
          h(
            "div",
            { className: "text-center mt-10" },
            "\r\n                ",
            h(
              "a",
              {
                href: "#",
                className:
                  "inline-flex items-center gap-3 text-white font-semibold text-sm px-8 py-3 rounded-full shadow-lg hover:scale-105 transition scroll-to-form",
                style: {
                  background:
                    "linear-gradient(180deg, #B60649 0%, #FF286B 100%)",
                },
              },
              config.copy["download_brochure"],
              h(
                "svg",
                {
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
          "\r\n    ",
        ),
      );
    case "faculty":
      return h(
        "section",
        {
          className:
            "relative w-full py-2 xl:py-12 overflow-hidden bg-[#F3F4F6]",
        },
        "\r\n        ",
        h(
          "div",
          {
            className:
              "container md:max-w-[1350px] w-[85%] md:w-[80%] mx-auto p-8 ",
          },
          "\r\n            ",
          h(
            "h2",
            {
              className:
                "font-roboto font-semibold text-[27px] font-[700] text-center mb-4 md:mb-8",
            },
            config.copy["learn_from_the_best"],
          ),
          "\r\n\r\n            ",
          h(
            "div",
            {
              className:
                "grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mx-auto mt-6",
            },
            "\r\n                ",
            h(
              "div",
              { className: "p-2 rounded-xl text-center" },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "mx-auto w-40 h-40 rounded-full overflow-hidden border-4 border-[#B60649]",
                },
                "\r\n                        ",
                h("img", {
                  src: config.images["img_src"],
                  className: "w-full h-full object-cover",
                  loading: "lazy",
                }),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "h3",
                {
                  className:
                    "text-[#B60649] text-[14px] lg:text-[20px] 2xl:text-[28px] leading-tight 2xl:leading-[20px] font-semibold mt-3",
                },
                config.copy["prof_nava_subramaniam"],
              ),
              "\r\n                    ",
              h(
                "p",
                {
                  className:
                    "text-[#636363] text-[14px] lg:text-[16px] 2xl::text-[18px] leading-[15px] md:leading-[30px] font-medium mt-1  md:mt-2",
                },
                config.copy["school_of_business_coimbatore_qualification_ph_d"],
              ),
              "\r\n                ",
            ),
            "\r\n                ",
            h(
              "div",
              { className: "p-2 rounded-xl text-center" },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "mx-auto w-40 h-40 rounded-full overflow-hidden border-4 border-[#B60649]",
                },
                "\r\n                        ",
                h("img", {
                  src: config.images["img_src_2"],
                  className: "w-full h-full object-cover",
                  loading: "lazy",
                }),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "h3",
                {
                  className:
                    "text-[#B60649] text-[14px] lg:text-[20px] 2xl:text-[28px] leading-tight 2xl:leading-[20px] font-semibold mt-3",
                },
                config.copy["dr_manoj_p"],
              ),
              "\r\n                    ",
              h(
                "p",
                {
                  className:
                    "text-[#636363] text-[14px] lg:text-[16px] 2xl::text-[18px] leading-[15px] md:leading-[30px] font-medium mt-1  md:mt-2",
                },
                config.copy["dean_school_of_business_bengaluru_qualification"],
              ),
              "\r\n                ",
            ),
            "\r\n                ",
            h(
              "div",
              { className: "p-2 rounded-xl text-center" },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "mx-auto w-40 h-40 rounded-full overflow-hidden border-4 border-[#B60649]",
                },
                "\r\n                        ",
                h("img", {
                  src: config.images["img_src_3"],
                  className: "w-full h-full object-cover",
                  loading: "lazy",
                }),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "h3",
                {
                  className:
                    "text-[#B60649] text-[14px] lg:text-[20px] 2xl:text-[28px] leading-tight 2xl:leading-[20px] font-semibold mt-3",
                },
                config.copy["prof_rajiv_prasad"],
              ),
              "\r\n                    ",
              h(
                "p",
                {
                  className:
                    "text-[#636363] text-[14px] lg:text-[16px] 2xl::text-[18px] leading-[15px] md:leading-[30px] font-medium mt-1  md:mt-2",
                },
                config.copy["principal_school_of_business_kochi_qualification"],
              ),
              "\r\n                ",
            ),
            "\r\n                ",
            h(
              "div",
              { className: "p-2 rounded-xl text-center" },
              "\r\n                    ",
              h(
                "div",
                {
                  className:
                    "mx-auto w-40 h-40 rounded-full overflow-hidden border-4 border-[#B60649]",
                },
                "\r\n                        ",
                h("img", {
                  src: config.images["img_src_4"],
                  className: "w-full h-full object-cover",
                  loading: "lazy",
                }),
                "\r\n                    ",
              ),
              "\r\n                    ",
              h(
                "h3",
                {
                  className:
                    "text-[#B60649] text-[14px] lg:text-[20px] 2xl:text-[28px] leading-tight  font-semibold mt-3",
                },
                config.copy["dr_viswanathan_p_k"],
              ),
              "\r\n                    ",
              h(
                "p",
                {
                  className:
                    "text-[#636363] text-[14px] lg:text-[16px] 2xl::text-[18px] leading-[15px] md:leading-[30px] font-medium mt-1  md:mt-2",
                },
                config.copy[
                  "principal_school_of_business_amritapuri_qualification"
                ],
              ),
              "\r\n                ",
            ),
            "\r\n            ",
          ),
          "\r\n\r\n            ",
          h(
            "p",
            { className: "text-center" },
            h("small", {}, config.copy["the_above_list_of_faculty_is"]),
          ),
          "\r\n\r\n            ",
          "\r\n            ",
          h(
            "div",
            { className: "text-center mt-8" },
            "\r\n                ",
            h(
              "a",
              {
                href: "#",
                className:
                  "inline-flex items-center gap-3 text-white font-semibold text-sm px-8 py-3 rounded-full shadow-lg hover:scale-105 transition scroll-to-form",
                style: {
                  background:
                    "linear-gradient(180deg, #B60649 0%, #FF286B 100%)",
                },
              },
              config.copy["download_brochure"],
              h(
                "svg",
                {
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
          "\r\n        ",
        ),
        "\r\n    ",
      );
    default:
      throw new Error("Unknown Cards variant");
  }
}
