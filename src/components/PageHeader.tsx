import type { CSSProperties, ReactNode } from "react";

/**
 * The opening of an inner page: a small mono eyebrow, a large title that rises into its window, and a lead that
 * surfaces after it. A title that morphs from another page (transitionName) skips the rise, so the two motions do
 * not fight.
 */
export function PageHeader({
  title,
  eyebrow,
  transitionName,
  children,
}: {
  title: string;
  eyebrow?: string;
  /** Matches a heading on another page so the two morph into each other during navigation. */
  transitionName?: string;
  children?: ReactNode;
}) {
  return (
    <header className="pb-12 pt-14 md:pb-20 md:pt-24">
      {eyebrow ? (
        <p className="eyebrow hero-fade" style={{ "--d": "100ms" } as CSSProperties}>
          {eyebrow}
        </p>
      ) : null}
      <h1
        className="section-title mt-6 w-fit"
        style={transitionName ? { viewTransitionName: transitionName } : undefined}
      >
        {transitionName ? (
          title
        ) : (
          <span className="ln">
            <span>{title}</span>
          </span>
        )}
      </h1>
      {children ? (
        <p
          className="hero-fade mt-8 max-w-2xl text-lg text-text-secondary md:text-xl md:leading-relaxed"
          style={{ "--d": "600ms" } as CSSProperties}
        >
          {children}
        </p>
      ) : null}
    </header>
  );
}
