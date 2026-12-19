/**
 * Site-wide settings. Personal content (bio, roles, skills) moves to content
 * collections in later milestones; this file holds only what every page needs.
 */
export const site = {
  name: "Mathankumar Jayachandran",
  shortName: "mathanj.dev",
  headline: "Backend & Platform Engineer · Tech Lead",
  /** One line under the author name at the end of every post. */
  bio: "Backend and platform engineer, tech lead on regulated life-sciences software.",
  location: "Coimbatore, India",
  /** Shown beside the location in the home page byline. */
  availability: "open to remote and relocation",
  locale: "en",
  /**
   * Until launch, every page asks search engines not to index it, so preview
   * and workers.dev deployments never show up in search results.
   * Flip to true in the launch milestone.
   */
  indexable: false,
} as const;

export interface NavItem {
  label: string;
  href: string;
}

/** Primary navigation, in header order. */
export const nav: readonly NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "Writing", href: "/writing" },
  { label: "About", href: "/about" },
  { label: "Experience", href: "/experience" },
  { label: "Contact", href: "/contact" },
];

/**
 * Public profiles and contact. A profile left undefined is simply not
 * rendered, so nothing links to an account that does not exist yet.
 */
export const profiles: {
  github: string;
  linkedin: string | undefined;
} = {
  github: "https://github.com/mathanj-dev",
  // TODO: add once Mathan shares the LinkedIn URL.
  linkedin: undefined,
};

/**
 * The public address, kept in two parts so the full address never appears
 * in the HTML. See EmailLink.astro.
 */
export const email = { user: "hello", domain: "mathanj.dev" } as const;

/**
 * Where the header's Resume button points. The PDF lands with the
 * Experience page; until then the button leads to that page.
 */
export const resumeHref = "/experience";
