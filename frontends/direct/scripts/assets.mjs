import { prepareContent } from "./prepare-content.mjs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
await mkdir("public/vendor", { recursive: true });
const copies = {
  "swiper/swiper-bundle.min.js": "swiper-bundle.min.js",
  "swiper/swiper-bundle.min.css": "swiper-bundle.min.css",
  "intl-tel-input/build/js/intlTelInput.min.js": "intlTelInput.min.js",
  "intl-tel-input/build/js/utils.js": "utils.js",
  "intl-tel-input/build/css/intlTelInput.css": "intlTelInput.css",
  "choices.js/public/assets/scripts/choices.min.js": "choices.min.js",
  "choices.js/public/assets/styles/choices.min.css": "choices.min.css",
};
for (const [src, to] of Object.entries(copies))
  await copyFile("node_modules/" + src, "public/vendor/" + to);
await mkdir("public/img", { recursive: true });
for (const f of ["flags.png", "flags@2x.png"])
  await copyFile(
    "node_modules/intl-tel-input/build/img/" + f,
    "public/img/" + f,
  );
for (const name of ["script.js"]) {
  const file = "public/js/" + name;
  let s = await readFile(file, "utf8");
  s = s.replace(
    /https:\/\/cdnjs.cloudflare.com\/ajax\/libs\/intl-tel-input\/17.0.8\/js\/utils.js/g,
    "/vendor/utils.js",
  );
  await writeFile(file, s);
}

// Named HTML sections are canonical; compatibility bodies and React data are generated.
await prepareContent();
