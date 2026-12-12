import { getCollection, type CollectionEntry } from "astro:content";
import { includeDrafts } from "@/lib/build-env";

export type WorkEntry = CollectionEntry<"work">;

/** Case studies visible in this build, in their set order. */
export async function getWork(): Promise<WorkEntry[]> {
  const entries = await getCollection(
    "work",
    ({ data }) => includeDrafts || !data.draft,
  );
  return entries.sort((a, b) => a.data.order - b.data.order);
}

/** Facts that are still null in a case study's frontmatter. */
export function missingFacts(entry: WorkEntry): string[] {
  const { role, context, period } = entry.data;
  return Object.entries({ role, context, period })
    .filter(([, value]) => value === null)
    .map(([key]) => key);
}
