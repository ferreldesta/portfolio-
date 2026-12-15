"use client";

import { useEffect } from "react";

/**
 * Jumps to a section of the current page are handled here as a plain scroll.
 *
 * A native fragment link fires `popstate`, and next-view-transitions answers every `popstate` with a page view
 * transition, so each in-page jump cross-faded from a snapshot of where the visitor was (often the bright hero) and
 * read as a flash. The URL still gets the hash, through `replaceState` (which fires no event), and keyboard users
 * still land on the target, as they would with the native link.
 */
export function HashLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self")) return;

      const url = new URL(link.href);
      const here = window.location;
      if (!url.hash || url.origin !== here.origin || url.pathname !== here.pathname || url.search !== here.search) return;

      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;

      event.preventDefault();
      // No explicit behavior, so the page's own scroll-behavior applies (smooth, or instant for reduced motion).
      target.scrollIntoView();
      // Keep Next's history state so the router still recognises this entry.
      history.replaceState(history.state, "", url.hash);

      // A link activated from the keyboard moves focus along, like the native jump does for the skip link.
      if (event.detail === 0 && target !== document.documentElement) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
