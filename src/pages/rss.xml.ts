/**
 * RSS feed of published posts at /rss.xml (Phase 1, FR-5). Built from the
 * same list as the Writing index, so drafts appear only in preview builds.
 */
import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { site } from "@/config/site";
import { getPosts, postHref } from "@/lib/posts";

export const GET: APIRoute = async (context) => {
  const posts = await getPosts();
  return rss({
    title: `${site.name} · Writing`,
    description:
      "Engineering posts on Java backends, Moqui, APIs, PostgreSQL, cloud and delivery.",
    site: context.site ?? "https://mathanj.dev",
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: postHref(post),
      categories: post.data.tags,
    })),
    customData: `<language>${site.locale}</language>`,
  });
};
