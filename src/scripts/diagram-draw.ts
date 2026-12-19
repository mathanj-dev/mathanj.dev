/**
 * Draws a diagram's connectors in once, the first time the diagram
 * scrolls into view: each line traces from its start to its arrowhead,
 * one after another, and its label fades in after it.
 *
 * Fails open: the hidden starting state is set here, by script, so a
 * diagram always shows complete when this does not run. It does nothing
 * for visitors who ask for reduced motion. The animation itself is CSS
 * (see Diagram.astro).
 */
export function initDiagramDraw(): void {
  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const diagrams = document.querySelectorAll<HTMLElement>(
    ".diagram:not(.diagram--mini):not([data-draw])",
  );
  if (diagrams.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.dataset["draw"] = "drawing";
        observer.unobserve(el);
      }
    },
    { threshold: 0.35 },
  );

  for (const diagram of diagrams) {
    for (const svg of diagram.querySelectorAll("svg")) {
      svg.querySelectorAll<SVGElement>(".dg-arrow").forEach((arrow, i) => {
        arrow.style.setProperty("--i", String(i));
      });
    }
    diagram.dataset["draw"] = "waiting";
    observer.observe(diagram);
  }
}
