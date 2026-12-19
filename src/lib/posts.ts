import { getCollection, type CollectionEntry } from "astro:content";
import { includeDrafts } from "@/lib/build-env";

export type PostEntry = CollectionEntry<"posts">;

/** Posts visible in this build, newest first. */
export async function getPosts(): Promise<PostEntry[]> {
  const entries = await getCollection(
    "posts",
    ({ data }) => includeDrafts || !data.draft,
  );
  return entries.sort(
    (a, b) =>
      b.data.date.getTime() - a.data.date.getTime() ||
      a.data.title.localeCompare(b.data.title),
  );
}

export function postHref(entry: PostEntry): string {
  return `/writing/${entry.id}`;
}

/** URL slug for a tag label: "REST APIs" → "rest-apis". */
export function tagSlug(label: string): string {
  return label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export function tagHref(label: string): string {
  return `/writing/tag/${tagSlug(label)}`;
}

export interface Tag {
  label: string;
  slug: string;
  posts: PostEntry[];
}

/**
 * Every tag used by the given posts, alphabetical. Labels that differ only
 * in case or punctuation share a slug; the first spelling seen is kept.
 */
export function collectTags(posts: readonly PostEntry[]): Tag[] {
  const tags = new Map<string, Tag>();
  for (const post of posts) {
    for (const label of post.data.tags) {
      const slug = tagSlug(label);
      const tag = tags.get(slug) ?? { label, slug, posts: [] };
      tag.posts.push(post);
      tags.set(slug, tag);
    }
  }
  return [...tags.values()].sort((a, b) => a.label.localeCompare(b.label));
}

/** Posts grouped by publication year, newest year first. */
export function groupByYear(
  posts: readonly PostEntry[],
): { year: number; posts: PostEntry[] }[] {
  const years = new Map<number, PostEntry[]>();
  for (const post of posts) {
    const year = post.data.date.getUTCFullYear();
    years.set(year, [...(years.get(year) ?? []), post]);
  }
  return [...years.entries()]
    .sort(([a], [b]) => b - a)
    .map(([year, list]) => ({ year, posts: list }));
}

const WORDS_PER_MINUTE = 220;

/**
 * Minutes to read an MDX body: words outside import lines and JSX tags,
 * at 220 words a minute, at least one.
 */
export function readingMinutes(body: string | undefined): number {
  const words = (body ?? "")
    .replace(/^(import|export)\s.*$/gm, "")
    .replace(/<\/?[A-Za-z][^>]*>/g, " ")
    .split(/\s+/)
    .filter((word) => /[\p{Letter}\p{Number}]/u.test(word)).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "12 Jan 2027". Dates are calendar dates, so always read in UTC. */
export function formatDate(date: Date): string {
  return dateFormat.format(date);
}

/** "2027-01-12", for <time datetime>. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
