/**
 * Open Graph share images, one PNG per page, made at build time.
 * /og/index.png is the home page's; /og/work/<slug>.png a case study's.
 * See src/lib/og/ for the pages list and the drawing.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { getDiagram } from "@/diagrams";
import { getOgPages, ogImagePath, type OgPage } from "@/lib/og/pages";
import { renderOgPng } from "@/lib/og/render";

export const getStaticPaths = (async () => {
  const pages = await getOgPages();
  return pages.map((page) => ({
    params: {
      path: ogImagePath(page.path).slice("/og/".length, -".png".length),
    },
    props: { page },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ page: OgPage }> = async ({ props }) => {
  const { page } = props;
  let diagramSvg: string | undefined;
  if (page.diagram) {
    const container = await AstroContainer.create();
    diagramSvg = await container.renderToString(getDiagram(page.diagram), {
      props: { variant: "mini" },
    });
  }
  const png = await renderOgPng({
    kicker: page.kicker,
    title: page.title,
    subtitle: page.subtitle,
    diagramSvg,
    portrait: page.portrait,
  });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
