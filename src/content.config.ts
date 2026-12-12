import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * A fact on the case study's fact strip. `null` means "not confirmed yet":
 * it shows as a dashed slot in previews and fails a production build.
 */
const fact = z.string().min(1).nullable();

/**
 * Case studies. One MDX file per case study in src/content/work/; the file
 * name is the URL slug (/work/<slug>). The body must use the h2 sections
 * listed in src/lib/case-study.ts, in that order (checked when the page builds).
 */
const work = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/work" }),
  schema: z.object({
    title: z.string().min(1),
    /** One sentence under the title. */
    dek: z.string().min(1),
    /** Meta description for search results, 50–160 characters. */
    description: z.string().min(50).max(160),
    theme: z.enum(["security", "data", "platform", "integration"]),
    role: fact,
    context: fact,
    stack: z.array(z.string().min(1)).min(1),
    /** Optional: left out when the dates are not known. */
    period: z.string().min(1).optional(),
    /** Position on the work index and in previous/next links, from 1. */
    order: z.number().int().positive(),
    featured: z.boolean().default(false),
    /** File name (without .astro) of the diagram in src/diagrams/. */
    diagram: z.string().min(1),
    /** Drafts are built in previews only, never in production. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { work };
