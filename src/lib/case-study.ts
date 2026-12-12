/**
 * The fixed section order of every case study (Phase 1, FR-3). Each is an
 * h2 in the MDX body; the table of contents is built from them.
 */
export const caseStudySections = [
  "Overview",
  "Problem",
  "Architecture",
  "My responsibilities",
  "Challenges",
  "Solutions",
  "Outcome",
  "What I'd do differently",
] as const;

export const themeLabels = {
  security: "Security and identity",
  data: "Data and compliance",
  platform: "Platform and delivery",
  integration: "Integration",
} as const;

/** Markdown turns ' into a typographic ’; compare the plain form. */
function plain(text: string): string {
  return text.replace(/\u2019/g, "'");
}

/**
 * Compares a case study's h2 headings with the fixed list and returns a
 * readable error, or undefined when they match exactly.
 */
export function sectionOrderError(
  slug: string,
  headings: readonly string[],
): string | undefined {
  const expected: readonly string[] = caseStudySections;
  const same =
    headings.length === expected.length &&
    headings.every((h, i) => plain(h) === expected[i]);
  if (same) return undefined;
  return [
    `Case study "${slug}" must have exactly these h2 sections, in order:`,
    `  expected: ${expected.join(" · ")}`,
    `  found:    ${headings.join(" · ") || "(none)"}`,
  ].join("\n");
}
