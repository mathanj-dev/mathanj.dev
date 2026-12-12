/**
 * Turns every EmailLink placeholder into a working mailto link. The address
 * lives in two data attributes so simple scrapers never see it whole.
 */
export function revealEmailLinks(root: ParentNode = document): void {
  for (const link of root.querySelectorAll<HTMLAnchorElement>(
    "a[data-email-user][data-email-domain]",
  )) {
    const { emailUser, emailDomain, emailLabel } = link.dataset;
    if (!emailUser || !emailDomain) continue;
    const address = `${emailUser}@${emailDomain}`;
    link.href = `mailto:${address}`;
    link.textContent = emailLabel ?? address;
  }
}
