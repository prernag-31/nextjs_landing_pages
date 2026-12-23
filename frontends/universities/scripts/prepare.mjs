import { readFile, writeFile, mkdir, copyFile, cp } from "node:fs/promises";
import { rewritePresentation } from "../lib/presentation.mjs";
import { createHash } from "node:crypto";
import { runtimeScriptsFor } from "../../otp/lib/tracking.mjs";
import tracking from "../../otp/config/site.mjs";
await cp("../otp/public", "public/amrita", { recursive: true });
// Canonical Amrita content is reused; no PHP/config source enters the build.
for (const [source, policy] of [
  ["otp", "otp"],
  ["direct", "nonotp"],
]) {
  for (const variant of ["index", "thankyou"]) {
    const meta = JSON.parse(
      await readFile(`../${source}/content/${variant}.json`, "utf8"),
    );
    const manifest = JSON.parse(
      await readFile(`../${source}/content/pages.json`, "utf8"),
    )[variant];
    const sections = JSON.parse(
      await readFile(
        `../${source}/content/${variant}-runtime-sections.json`,
        "utf8",
      ),
    ).map((s) => ({ ...s, html: s.html.replace(/<!--[\s\S]*?-->/g, "") }));
    const nativeContent = JSON.parse(
      await readFile(`../${source}/content/native-page.json`, "utf8"),
    );
    if (variant === "index") {
      // Static browser code is cached as files instead of duplicated in __NEXT_DATA__.
      const scripts = runtimeScriptsFor(
        meta,
        { EMAIL_HASH: "", PHONE_HASH: "" },
        tracking,
      );
      await mkdir("public/amrita/runtime", { recursive: true });
      meta.scripts = await Promise.all(
        scripts.map(async (script) => {
          if (script.src || !script.body) return { ...script, external: false };
          const body = rewritePresentation(script.body, {
            university: "amrita",
            campaignId: source === "otp" ? "mba-otp" : "mba-direct",
            path: `/amrita/mba/${policy}`,
          });
          const name =
            createHash("sha256").update(body).digest("hex").slice(0, 16) +
            ".js";
          await writeFile("public/amrita/runtime/" + name, body);
          return { src: "/amrita/runtime/" + name, body: "", external: false };
        }),
      );
    }
    await mkdir(`content/amrita/${policy}`, { recursive: true });
    await writeFile(
      `content/amrita/${policy}/${variant}.json`,
      JSON.stringify({ ...meta, nativeContent, sections }),
    );
  }
  await cp(`../${source}/public/js`, `public/amrita/${policy}/js`, {
    recursive: true,
  });
  const { readdir } = await import("node:fs/promises");
  for (const entry of await readdir(`public/amrita/${policy}/js`, {
    withFileTypes: true,
  })) {
    if (!entry.isFile() || !entry.name.endsWith(".js")) continue;
    const file = `public/amrita/${policy}/js/${entry.name}`;
    await writeFile(
      file,
      rewritePresentation(
        await readFile(`../${source}/public/js/${entry.name}`, "utf8"),
        {
          university: "amrita",
          campaignId: source === "otp" ? "mba-otp" : "mba-direct",
          path: `/amrita/mba/${policy}`,
        },
      ),
    );
  }
}
// Use packaged styles/scripts, never the browser Tailwind compiler.
await mkdir("public/bvdu/vendor", { recursive: true });
for (const [from, to] of [
  ["intl-tel-input/build/js/intlTelInput.min.js", "intlTelInput.min.js"],
  ["intl-tel-input/build/js/utils.js", "utils.js"],
  ["intl-tel-input/build/css/intlTelInput.css", "intlTelInput.css"],
])
  await copyFile("node_modules/" + from, "public/bvdu/vendor/" + to);
for (const name of ["index", "thankyou"]) {
  const file = `content/bvdu/${name}.json`,
    page = JSON.parse(await readFile(file, "utf8"));
  page.head = page.head.replace(/<title[^>]*>[\s\S]*?<\/title>/gi, "");
  if (name === "index" && !page.head.includes("/bvdu/site.css"))
    page.head += '<link rel="stylesheet" href="/bvdu/site.css">';
  page.scripts = page.scripts.map((s) => ({
    ...s,
    body: s.body?.replace(
      /document\.addEventListener\(["']DOMContentLoaded["'],/g,
      "window.mbaReady(",
    ),
  }));
  page.scripts = page.scripts.map((s) =>
    s.src?.includes("intl-tel-input")
      ? { ...s, src: "/bvdu/vendor/intlTelInput.min.js" }
      : s,
  );
  if (
    name === "index" &&
    !page.scripts.some((s) => s.body?.includes("universityPhoneReady"))
  )
    page.scripts.push({
      body: `window.mbaReady(()=>{document.querySelectorAll('input[type="tel"]').forEach(el=>{if(window.intlTelInput&&!el.dataset.universityPhoneReady){window.intlTelInput(el,{initialCountry:'in',separateDialCode:true,utilsScript:'/bvdu/vendor/utils.js'});el.dataset.universityPhoneReady='true';}});});`,
      src: null,
    });
  await writeFile(file, JSON.stringify(page));
}
