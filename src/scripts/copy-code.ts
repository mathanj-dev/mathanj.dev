/**
 * Copy buttons on code blocks (see lib/code-frame.ts). Buttons are hidden
 * in the HTML and shown only where the Clipboard API works, so visitors
 * without it never see a dead control. The result is announced through
 * one polite live region.
 */
const RESET_MS = 2000;

export function initCopyCode(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    "[data-code] [data-copy]",
  );
  if (buttons.length === 0 || !navigator.clipboard) return;

  const status = document.createElement("p");
  status.className = "visually-hidden";
  status.setAttribute("role", "status");
  document.body.append(status);

  for (const button of buttons) {
    const label = button.firstChild;
    if (!(label instanceof Text)) continue;
    let timer: number | undefined;
    button.hidden = false;
    button.addEventListener("click", () => {
      const code = button.closest("[data-code]")?.querySelector("pre code");
      if (!code) return;
      navigator.clipboard.writeText(code.textContent ?? "").then(
        () => {
          label.data = "Copied";
          status.textContent = "Code copied to the clipboard.";
          window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            label.data = "Copy";
            status.textContent = "";
          }, RESET_MS);
        },
        () => {
          status.textContent = "Copying failed. Select the code to copy it.";
        },
      );
    });
  }
}
