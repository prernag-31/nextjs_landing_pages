import { htmlToDOM } from "html-react-parser";
const containers = new Set([
  "header",
  "nav",
  "main",
  "section",
  "article",
  "aside",
  "footer",
  "div",
]);

// Compile trusted local templates only. Imported/user HTML must not enter this renderer.
export function compileSection(source, key) {
  const nodes = htmlToDOM(source, {
    withStartIndices: true,
    withEndIndices: true,
  });
  const elements = nodes.filter((node) => node.type === "tag");
  if (
    elements.length !== 1 ||
    !containers.has(elements[0].name) ||
    nodes.some(
      (node) =>
        !["tag", "text", "comment"].includes(node.type) ||
        (node.type === "text" && node.data.trim()),
    )
  )
    throw new Error(`Section ${key} must have one container root.`);
  const root = elements[0];
  if (
    Object.keys(root.attribs).some((name) => /^on/i.test(name)) ||
    Object.values(root.attribs).some((value) =>
      /__(?:CSRF|PAGE_URL|EMAIL_HASH|PHONE_HASH|QUERY_)/.test(value),
    )
  )
    throw new Error(
      `Section ${key}: keep root attributes static; place dynamic fields inside the section.`,
    );
  let quote = null,
    openingEnd = root.startIndex;
  for (; openingEnd <= root.endIndex; openingEnd++) {
    const char = source[openingEnd];
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") quote = char;
    else if (char === ">") break;
  }
  const closingStart = source.lastIndexOf("</", root.endIndex);
  if (
    closingStart <= openingEnd ||
    !new RegExp(`^</${root.name}\\s*>$`, "i").test(
      source.slice(closingStart, root.endIndex + 1),
    )
  )
    throw new Error(`Section ${key} needs a closing root tag.`);
  const whitespace = (items) =>
    items
      .filter((node) => node.type === "text")
      .map((node) => node.data)
      .join("");
  const index = nodes.indexOf(root);
  return {
    key,
    tag: root.name,
    attributes: root.attribs,
    html: source.slice(openingEnd + 1, closingStart),
    before: whitespace(nodes.slice(0, index)),
    after: whitespace(nodes.slice(index + 1)),
  };
}
