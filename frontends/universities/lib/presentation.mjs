import { sharedLinks } from "../../../contracts/shared-links.mjs";
export function rewritePresentation(text, { university, path, campaignId }) {
  const assets = "/" + university + "/";
  // Arbitrary Tailwind values form part of the compiled selector. Rewriting a
  // URL inside class="bg-[url(...)]" breaks the selector, not just the asset.
  const classes = [];
  const protectedText = text.replace(
    /\bclass(?:Name)?=(["'])([\s\S]*?)\1/g,
    (attribute) => {
      const key = `__PRESERVED_CLASS_${classes.length}__`;
      classes.push(attribute);
      return key;
    },
  );
  const result = protectedText
    .replace(/https:\/\/(?:www\.)?jaroeducation\.com\/terms-of-use\//g, sharedLinks.termsOfUse)
    .replace(/https:\/\/(?:www\.)?jaroeducation\.com\/pages\/grow-with-jaro-thankyou/g, sharedLinks.growWithJaroThankyou)
    .replace(/(["'])\.\/images\//g, `$1${assets}images/`)
    .replace(/(["'])style\.css/g, `$1${assets}style.css`)
    .replace(/(["'])\.\/img\//g, `$1${assets}img/`)
    // Unified campaigns emit one server-confirmed success event on thank-you.
    // Keep standalone scripts untouched and preserve surrounding conditions.
    .replaceAll("pushDataLayer(email, phone);", "void 0;")
    .replaceAll("pushDataLayer(data.email, data.phone);", "void 0;")
    .replace(
      /^(?:\.\/|\/)?(images|img|css|fonts|asset|upload|vendor|js)\//,
      (_, folder) => assets + folder + "/",
    )
    .replace(/href=(["'])javascript:void\(0\)\s*;?\s*\1/gi, 'href="#brochure"')
    .replace(
      /(["'(=])(?:\.\/|\/)?(images|img|css|fonts|asset|upload|vendor|js)\//g,
      (_, prefix, folder) => prefix + assets + folder + "/",
    )
    .replace(/(["'])\/site\.css/g, `$1${assets}site.css`)
    .replace(
      /\/amrita\/js\//g,
      `/amrita/${campaignId === "mba-direct" ? "nonotp" : "otp"}/js/`,
    )
    .replace(/(?:\.\/|\/)process\//g, `/api/campaigns/${campaignId}/`)
    .replace(/(?:\.\/)?thankyou(?:\.php)?\?/g, path + "/thankyou?")
    .replace(/(["'])\.\/thankyou(?:\.php)?\1/g, `'${path}/thankyou'`)
    .replace(/href=["']\.\/["']/g, `href="${path}"`)
    .replace(/^\.\/$/, path);
  return result.replace(
    /__PRESERVED_CLASS_(\d+)__/g,
    (_, index) => classes[Number(index)],
  );
}
export function renderValues(text, values) {
  const escape = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  return text.replace(
    /__(CSRF|PAGE_URL|EMAIL_HASH|PHONE_HASH|SECONDS|QUERY_[a-z_]+)__/g,
    (_, k) => escape(values[k]),
  );
}
export function mapPresentation(value, config) {
  if (typeof value === "string") return rewritePresentation(value, config);
  if (Array.isArray(value))
    return value.map((item) => mapPresentation(item, config));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        ["className", "class"].includes(key)
          ? item
          : mapPresentation(item, config),
      ]),
    );
  return value;
}
