/**
 * Normalises a request path for comparison: no ".html" suffix (build.format
 * is "file"), no trailing slash, "/" for the home page.
 */
export function normalisePath(pathname: string): string {
  const path = pathname.replace(/\.html$/, "").replace(/\/+$/, "");
  return path === "" || path === "/index" ? "/" : path;
}

/**
 * aria-current for a nav link: "page" on the page itself, "true" anywhere
 * inside its section (e.g. a case study under /work), otherwise undefined.
 */
export function ariaCurrent(
  href: string,
  pathname: string,
): "page" | "true" | undefined {
  const current = normalisePath(pathname);
  if (current === href) return "page";
  if (href !== "/" && current.startsWith(`${href}/`)) return "true";
  return undefined;
}
