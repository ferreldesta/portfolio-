"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Counts a figure up from zero with a long ease-out, so it settles rather than stops. */
function countUp(element: HTMLElement) {
  const target = Number(element.dataset.value);
  if (!Number.isFinite(target)) return;
  const start = performance.now();
  const duration = 1700;
  const step = (now: number) => {
    const k = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - k, 4);
    element.textContent = String(Math.round(target * eased));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * One conductor for the motion that depends on scroll and pointer, so every page moves the same way:
 *
 * - `.rv` blocks rise out of soft focus as they come on screen and sink back out as they leave: upward when they
 *   leave over the top, so scrolling back brings them down into place again.
 * - `.count[data-value]` figures count up each time they are revealed.
 * - `[data-parallax]` layers drift against the scroll at the given rate; the hero copy lifts and fades as the page
 *   moves on.
 * - `.lux-card` surfaces carry a soft light that follows the pointer.
 * - The hairline at the top of the window fills as the page is read.
 *
 * Everything renders in its final state on the server. Blocks are only hidden once this script has marked them,
 * and the ones already on screen are marked as shown in the same pass, so nothing flashes. Visitors who ask for
 * reduced motion get the still page.
 */
export function MotionDirector() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = document.getElementById("read-progress");
    const blocks = Array.from(document.querySelectorAll<HTMLElement>(".rv"));
    const layers = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const hero = document.querySelector<HTMLElement>("[data-hero-copy]");

    let observer: IntersectionObserver | null = null;

    if (!reduce) {
      const viewport = window.innerHeight;
      // Arm every block; the ones already on screen are shown in the same pass, so they never blink.
      for (const block of blocks) {
        const rect = block.getBoundingClientRect();
        if (rect.top < viewport * 0.95 && rect.bottom > 0) block.classList.add("in");
        block.dataset.armed = "";
      }

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const block = entry.target as HTMLElement;
            const height = entry.rootBounds?.height ?? window.innerHeight;
            // Tall blocks never reach a large ratio, so a third of the screen filled also counts as in view.
            const visible = entry.intersectionRatio >= 0.14 || entry.intersectionRect.height > height * 0.3;
            const shown = block.classList.contains("in");

            if (visible && !shown) {
              block.classList.add("in");
              block.classList.remove("up");
              block.querySelectorAll<HTMLElement>(".count[data-value]").forEach(countUp);
              if (block.matches(".count[data-value]")) countUp(block);
            } else if (!visible && shown) {
              const above = entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0);
              block.classList.remove("in");
              block.classList.toggle("up", above);
            }
          }
        },
        { rootMargin: "-5% 0px -5% 0px", threshold: [0, 0.08, 0.14, 0.3, 0.6] },
      );
      blocks.forEach((block) => observer?.observe(block));
    }

    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const top = window.scrollY;
      const viewport = window.innerHeight;
      const max = document.documentElement.scrollHeight - viewport;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, top / max) : 0})`;
      if (reduce) return;

      for (const layer of layers) {
        const host = (layer.closest("section") ?? layer.parentElement) as HTMLElement | null;
        if (!host) continue;
        const rect = host.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > viewport + 200) continue;
        const rate = Number(layer.dataset.parallax) || 0.2;
        const offset = (rect.top + rect.height / 2 - viewport / 2) * rate;
        layer.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }

      if (hero && top < viewport * 1.2) {
        hero.style.transform = `translate3d(0, ${(top * 0.28).toFixed(1)}px, 0)`;
        hero.style.opacity = String(Math.max(0, 1 - top / (viewport * 0.85)));
      }
    };

    const requestFrame = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(onScroll);
    };

    // The light on a card sits where the pointer is.
    const onPointer = (event: PointerEvent) => {
      const card = (event.target as Element | null)?.closest?.<HTMLElement>(".lux-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };

    onScroll();
    window.addEventListener("scroll", requestFrame, { passive: true });
    window.addEventListener("resize", requestFrame);
    document.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", requestFrame);
      window.removeEventListener("resize", requestFrame);
      document.removeEventListener("pointermove", onPointer);
      if (hero) {
        hero.style.transform = "";
        hero.style.opacity = "";
      }
    };
  }, [pathname]);

  return null;
}
