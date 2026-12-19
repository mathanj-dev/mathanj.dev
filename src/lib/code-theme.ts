/**
 * Syntax colours for code blocks, one theme per colour scheme.
 *
 * Built from the Blueprint palette instead of a stock Shiki theme: stock
 * themes put comments at about 4:1 on our code background, which axe flags.
 * Every colour here is at least 4.5:1 on --color-code-bg in its scheme;
 * tests/e2e/code-theme.spec.ts checks that, so a new colour cannot slip
 * under it.
 *
 * Kept deliberately small: ink for most text, muted comments, accent-text
 * keywords (as in the spec mockup), and three supporting hues for strings,
 * literals and names.
 */

export interface CodePalette {
  /** The --color-code-bg value the colours are checked against. */
  background: string;
  foreground: string;
  comment: string;
  keyword: string;
  string: string;
  literal: string;
  name: string;
}

export const codePalettes: Record<"light" | "dark", CodePalette> = {
  light: {
    background: "#f6f7f9",
    foreground: "#0d0f12",
    comment: "#5a6069",
    keyword: "#b83f05",
    string: "#17692f",
    literal: "#0a58a8",
    name: "#6a35b5",
  },
  dark: {
    background: "#16181c",
    foreground: "#eceef0",
    comment: "#9aa1aa",
    keyword: "#ff8a4c",
    string: "#8fd19e",
    literal: "#7cc0ff",
    name: "#cfa9ff",
  },
};

/** TextMate scopes for each palette role. */
const scopes: Record<
  Exclude<keyof CodePalette, "background" | "foreground">,
  string[]
> = {
  comment: ["comment", "punctuation.definition.comment", "string.comment"],
  keyword: [
    "keyword",
    "storage",
    "storage.type",
    "storage.modifier",
    "entity.name.tag",
    "keyword.operator.new",
    "keyword.control",
    "markup.deleted",
  ],
  string: [
    "string",
    "punctuation.definition.string",
    "string.quoted",
    "markup.inserted",
  ],
  literal: [
    "constant",
    "constant.numeric",
    "constant.language",
    "support.constant",
    "variable.other.constant",
    "entity.other.attribute-name",
    "support.type.property-name",
    "meta.object-literal.key",
  ],
  name: [
    "entity.name.function",
    "support.function",
    "entity.name.type",
    "entity.name.class",
    "support.class",
    "support.type",
  ],
};

/** A Shiki (TextMate) theme for one palette. */
export function codeTheme(scheme: "light" | "dark") {
  const p = codePalettes[scheme];
  return {
    name: `blueprint-${scheme}`,
    type: scheme,
    colors: {
      "editor.background": p.background,
      "editor.foreground": p.foreground,
    },
    tokenColors: [
      { settings: { foreground: p.foreground } },
      ...Object.entries(scopes).map(([role, scope]) => ({
        scope,
        settings: { foreground: p[role as keyof typeof scopes] },
      })),
    ],
  };
}

/** WCAG contrast ratio between two #rrggbb colours. */
export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}
