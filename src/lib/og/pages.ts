/**
 * Every page that gets an Open Graph share image, with the text and diagram
 * drawn on it. src/pages/og/[...path].png.ts renders one PNG per entry at
 * build time, and BaseLayout points each page's og:image at its entry.
 *
 * A new top-level page needs a line in `staticPages`; the e2e suite fails
 * if any built page has no share image of its own.
 */
import { site } from "@/config/site";
import { collectTags, formatDate, getPosts, postHref } from "@/lib/posts";
import { getWork } from "@/lib/work";

export interface OgPage {
  /** The page's URL path, e.g. "/" or "/work/single-sign-on". */
  path: string;
  /** Small mono label at the top right, e.g. "Case study". */
  kicker: string;
  title: string;
  /** Shown under the title on cards without a diagram. */
  subtitle?: string;
  /** A diagram slug from src/diagrams/index.ts, drawn under the title. */
  diagram?: string;
  /** Show the portrait (home and About). */
  portrait?: boolean;
}

const staticPages: readonly OgPage[] = [
  {
    path: "/",
    kicker: "Portfolio",
    title: site.name,
    subtitle: site.bio,
    portrait: true,
  },
  {
    path: "/about",
    kicker: "About",
    title: "About",
    subtitle: "Background, how I work and what I'm aiming for next.",
    portrait: true,
  },
  {
    path: "/experience",
    kicker: "Experience",
    title: "Experience",
    subtitle: "Roles, responsibilities and technical contributions.",
  },
  {
    path: "/contact",
    kicker: "Contact",
    title: "Contact",
    subtitle: "Email, GitHub and résumé.",
  },
  {
    path: "/work",
    kicker: "Work",
    title: "Case studies",
    subtitle: "Backend and platform work on regulated life-sciences software.",
  },
  {
    path: "/writing",
    kicker: "Writing",
    title: "Engineering writing",
    subtitle: "Notes from building backend and platform systems.",
  },
];

export async function getOgPages(): Promise<OgPage[]> {
  const [work, posts] = await Promise.all([getWork(), getPosts()]);
  const diagramOf = new Map(work.map((w) => [w.id, w.data.diagram]));

  const workPages = work.map((entry): OgPage => ({
    path: `/work/${entry.id}`,
    kicker: "Case study",
    title: entry.data.title,
    diagram: entry.data.diagram,
  }));

  const postPages = posts.map((entry): OgPage => {
    const diagram = entry.data.related && diagramOf.get(entry.data.related.id);
    return {
      path: postHref(entry),
      kicker: `Writing · ${formatDate(entry.data.date)}`,
      title: entry.data.title,
      ...(diagram ? { diagram } : { subtitle: entry.data.tags.join(" · ") }),
    };
  });

  const tagPages = collectTags(posts).map((tag): OgPage => ({
    path: `/writing/tag/${tag.slug}`,
    kicker: "Writing",
    title: `Posts on ${tag.label}`,
    subtitle: `${tag.posts.length} ${tag.posts.length === 1 ? "post" : "posts"}`,
  }));

  return [...staticPages, ...workPages, ...postPages, ...tagPages];
}

/** "/" → "/og/index.png", "/work/sso" → "/og/work/sso.png". */
export function ogImagePath(pagePath: string): string {
  const clean = pagePath.replace(/\.html$/, "").replace(/\/+$/, "");
  return `/og${clean === "" ? "/index" : clean}.png`;
}
