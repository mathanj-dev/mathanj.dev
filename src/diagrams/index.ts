/**
 * Every diagram, by the slug a case study names in its `diagram` field.
 * Add a new diagram file here once; the build fails if a case study
 * names one that is not listed.
 */
import AndaFilingModule from "./anda-filing-module.astro";
import GmpAuditTrail from "./gmp-audit-trail.astro";
import PlatformDelivery from "./platform-delivery.astro";
import SingleSignOn from "./single-sign-on.astro";

const diagrams = {
  "single-sign-on": SingleSignOn,
  "gmp-audit-trail": GmpAuditTrail,
  "anda-filing-module": AndaFilingModule,
  "platform-delivery": PlatformDelivery,
} as const;

export type DiagramComponent = (typeof diagrams)[keyof typeof diagrams];

export function getDiagram(slug: string): DiagramComponent {
  if (slug in diagrams) return diagrams[slug as keyof typeof diagrams];
  throw new Error(
    `Unknown diagram "${slug}". Add src/diagrams/${slug}.astro and list it in src/diagrams/index.ts.`,
  );
}
