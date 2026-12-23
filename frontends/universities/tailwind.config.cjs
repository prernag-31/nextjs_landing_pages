const fs = require("node:fs");
module.exports = {
  content: [
    {
      raw: JSON.parse(fs.readFileSync("content/bvdu/index.json", "utf8")).body,
      extension: "html",
    },
  ],
  theme: { extend: { borderWidth: { 3: "3px" } } },
  plugins: [],
};
