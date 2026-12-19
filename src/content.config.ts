import { defineCollection, reference } from "astro:content";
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

/**
 * Blog posts. One MDX file per post in src/content/posts/; the file name is
 * the URL slug (/writing/<slug>).
 */
const posts = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string().min(1),
    /** Meta description, also the RSS summary: 50–160 characters. */
    description: z.string().min(50).max(160),
    /** Publication date, YYYY-MM-DD. */
    date: z.coerce.date(),
    /** Set when a post is revised in a way readers should know about. */
    updated: z.coerce.date().optional(),
    /** Topic labels as shown, e.g. "PostgreSQL". Each gets a tag page. */
    tags: z.array(z.string().min(1)).min(1).max(5),
    /** A case study the post relates to, linked at the end of the post. */
    related: reference("work").optional(),
    /** Drafts are built in previews only, never in production. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, posts };
