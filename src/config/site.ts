/**
 * Site-wide settings. Personal content (bio, roles, skills) moves to content
 * collections in later milestones; this file holds only what every page needs.
 */
export const site = {
  name: "Mathankumar Jayachandran",
  shortName: "mathanj.dev",
  headline: "Backend & Platform Engineer · Tech Lead",
  locale: "en",
  /**
   * Until launch, every page asks search engines not to index it, so preview
   * and workers.dev deployments never show up in search results.
   * Flip to true in the launch milestone.
   */
  indexable: false,
} as const;
