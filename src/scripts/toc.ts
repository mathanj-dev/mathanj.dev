/**
 * Marks the table-of-contents link for the section being read. A section
 * counts as current once its heading passes the top fifth of the viewport;
 * the last one passed wins. A section picked from the list stays current
 * until the reader scrolls again, because near the end of the page its
 * heading may never reach the top.
 */
export function initToc(): void {
  const toc = document.querySelector<HTMLElement>("[data-toc]");
  if (!toc || !("IntersectionObserver" in window)) return;

  const links = new Map<string, HTMLAnchorElement>();
  for (const link of toc.querySelectorAll<HTMLAnchorElement>("a[href^='#']")) {
    links.set(decodeURIComponent(link.hash.slice(1)), link);
  }
  const headings = [...links.keys()]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  if (headings.length === 0) return;

  const setCurrent = (id: string | undefined): void => {
    for (const [key, link] of links) {
      if (key === id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  };

  let picked: string | undefined;
  toc.addEventListener("click", (event) => {
    const link =
      event.target instanceof Element ? event.target.closest("a") : null;
    if (!link) return;
    picked = decodeURIComponent(link.hash.slice(1));
    setCurrent(picked);
  });
  const release = (): void => {
    picked = undefined;
  };
  for (const type of ["wheel", "touchstart", "keydown"] as const) {
    window.addEventListener(type, release, { passive: true });
  }

  const update = (): void => {
    if (picked) return;
    const line = window.innerHeight * 0.2;
    let current: string | undefined = headings[0]?.id;
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top <= line) current = heading.id;
    }
    setCurrent(current);
  };

  const observer = new IntersectionObserver(update, {
    rootMargin: "0px 0px -80% 0px",
  });
  for (const heading of headings) observer.observe(heading);
  update();
}
