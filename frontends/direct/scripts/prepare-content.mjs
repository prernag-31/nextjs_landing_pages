import { nativeSectionKeys } from "../lib/native-section-keys.mjs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { compileSection } from "../lib/page-sections.mjs";
export async function prepareContent() {
  const root = resolve("content"),
    pages = JSON.parse(await readFile(resolve(root, "pages.json"), "utf8"));
  for (const name of Object.keys(pages)) {
    if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error("Invalid page key");
    const definitions = pages[name].sections,
      keys = new Set(),
      sections = [],
      fragments = [];
    for (const definition of definitions) {
      const file = resolve(root, definition.file);
      if (!file.startsWith(root + sep) || keys.has(definition.key))
        throw new Error("Invalid page section manifest");
      keys.add(definition.key);
      const source = await readFile(file, "utf8");
      sections.push(compileSection(source, definition.key));
      fragments.push(source);
    }
    const native = new Set(
      nativeSectionKeys[name === "index" ? "landing" : name] || [],
    );
    await writeFile(
      resolve(root, name + "-runtime-sections.json"),
      JSON.stringify(
        sections.map((section) =>
          native.has(section.key) ? { ...section, html: "" } : section,
        ),
      ),
    );
    const body = fragments.join("");
    await writeFile(resolve(root, name + ".html"), body);
    await writeFile(resolve(root, name + "-body.json"), JSON.stringify(body));
    await writeFile(
      resolve(root, name + "-sections.json"),
      JSON.stringify(sections),
    );
  }
}
