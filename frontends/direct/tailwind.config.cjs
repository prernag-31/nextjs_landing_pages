const { readFileSync } = require("node:fs");

// Retain the source JSON spacing: Tailwind's token extraction is whitespace-sensitive.
function scanJson(value) {
  if (Array.isArray(value)) return `[${value.map(scanJson).join(", ")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value)
      .map(([key, item]) => `${JSON.stringify(key)}: ${scanJson(item)}`)
      .join(", ")}}`;
  }
  return JSON.stringify(value);
}

// Preserve the original scanner input when markup moves out of metadata JSON.
const pageSources = ["index", "thankyou"].map((name) => {
  const metadata = JSON.parse(readFileSync(`content/${name}.json`, "utf8"));
  return {
    raw: scanJson({
      head: metadata.head,
      body: readFileSync(`content/${name}.html`, "utf8"),
      bodyClass: metadata.bodyClass,
      scripts: metadata.scripts,
    }),
    extension: "json",
  };
});

module.exports = {
  content: ["./content/*-body.json", "./public/js/*.js", "./components/**/*.{js,jsx,mjs}", "./pages/**/*.{js,jsx}", ...pageSources],
  theme: {
    extend: {
      fontFamily: {
        raleway: ["Raleway", "sans-serif"],
        roboto: ["Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
