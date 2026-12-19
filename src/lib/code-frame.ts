/**
 * Shiki transformer that frames every fenced code block the way the spec's
 * "Code block" component looks: a header with the file name (or the
 * language when there is none) and a Copy button, above the highlighted
 * code. Done at build time, so the page ships no highlighting library.
 *
 * A file name comes from the fence's meta string:
 *
 *     ```json title="realm-client.json · illustrative"
 *
 * The Copy button is rendered hidden and shown by scripts/copy-code.ts only
 * where the Clipboard API is available, so it never appears broken.
 */
import type { AstroUserConfig } from "astro";

type ShikiConfig = NonNullable<
  NonNullable<AstroUserConfig["markdown"]>["shikiConfig"]
>;
type Transformer = NonNullable<ShikiConfig["transformers"]>[number];

/** Languages shown by a friendlier name in the header. */
const languageNames: Record<string, string> = {
  bash: "Shell",
  sh: "Shell",
  shell: "Shell",
  powershell: "PowerShell",
  java: "Java",
  groovy: "Groovy",
  sql: "SQL",
  json: "JSON",
  jsonc: "JSON",
  xml: "XML",
  yaml: "YAML",
  yml: "YAML",
  ts: "TypeScript",
  typescript: "TypeScript",
  js: "JavaScript",
  javascript: "JavaScript",
  html: "HTML",
  css: "CSS",
  dockerfile: "Dockerfile",
  nginx: "nginx",
  diff: "Diff",
  plaintext: "Text",
  text: "Text",
  txt: "Text",
};

/** Reads `title="…"` (or title='…') from a fence's meta string. */
export function titleFromMeta(meta: string | undefined): string | undefined {
  const match = meta?.match(/(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/);
  const title = (match?.[1] ?? match?.[2])?.trim();
  return title ? title : undefined;
}

export function languageLabel(lang: string): string {
  return languageNames[lang.toLowerCase()] ?? lang;
}

export function codeFrame(): Transformer {
  return {
    name: "mathanj:code-frame",
    root(root) {
      const pre = root.children.find(
        (node) => node.type === "element" && node.tagName === "pre",
      );
      if (!pre || pre.type !== "element") return;

      const label =
        titleFromMeta(this.options.meta?.__raw) ??
        languageLabel(this.options.lang);

      root.children = [
        {
          type: "element",
          tagName: "figure",
          properties: { className: ["code"], dataCode: "" },
          children: [
            {
              type: "element",
              tagName: "figcaption",
              properties: { className: ["code__label"] },
              children: [{ type: "text", value: label }],
            },
            {
              type: "element",
              tagName: "button",
              properties: {
                type: "button",
                className: ["code__copy"],
                dataCopy: "",
                hidden: true,
              },
              children: [
                { type: "text", value: "Copy" },
                {
                  type: "element",
                  tagName: "span",
                  properties: { className: ["visually-hidden"] },
                  children: [{ type: "text", value: ` code: ${label}` }],
                },
              ],
            },
            pre,
          ],
        },
      ];
    },
  };
}
