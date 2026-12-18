import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Link } from "next-view-transitions";
import { Chevron } from "@/components/Icons";
import { PageHeader } from "@/components/PageHeader";
import { getWriteupPaths } from "@/lib/writeups";

export const metadata: Metadata = { title: "Writeups | Ferrel Destatiananda Edwardo" };

export default function WriteupsPage() {
  const paths = getWriteupPaths();

  const rooms = paths.reduce((sum, path) => sum + path.rooms, 0);

  return (
    <div className="container-page pb-24 md:pb-32">
      <PageHeader title="Writeups" eyebrow="TryHackMe · Notes" transitionName="writeups-title">
        Notes from the TryHackMe rooms I have finished, grouped by learning path and section.
        {rooms > 0 ? ` ${rooms} rooms across ${paths.length} paths.` : null}
      </PageHeader>

      {paths.length > 1 ? (
        <nav aria-label="Learning paths" className="hero-fade mb-16 flex flex-wrap gap-2" style={{ "--d": "800ms" } as CSSProperties}>
          {paths.map((path) => (
            <a
              key={path.id}
              href={`#${path.id}`}
              className="glass-pill inline-flex min-h-11 items-center rounded-full px-5 text-sm text-text-secondary hover:text-text-primary"
            >
              {path.title}
            </a>
          ))}
        </nav>
      ) : null}

      {paths.length === 0 ? (
        <p className="text-text-secondary">No writeups published yet.</p>
      ) : (
        <div className="space-y-8">
          {paths.map((path, index) => (
              <section key={path.id} id={path.id} aria-labelledby={`${path.id}-title`} className="rv lux-card p-6 md:p-10">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="font-mono text-xs tracking-[0.2em] text-accent-text">{String(index + 1).padStart(2, "0")}</p>
                    <h2 id={`${path.id}-title`} className="wipe mt-3 text-3xl font-medium tracking-[-0.035em] md:text-4xl">
                      {path.title}
                    </h2>
                  </div>
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-text-tertiary">
                    {path.rooms} rooms
                    {path.writeups > 0 ? ` · ${path.writeups} ${path.writeups === 1 ? "writeup" : "writeups"}` : null}
                  </p>
                </div>

                <div className="mt-8 border-t border-text-primary/10 pt-2">
                  {path.sections.map((section) => (
                    <details key={section.id} className="group expand">
                      <summary className="-mx-4 flex min-h-14 cursor-pointer list-none items-center gap-4 rounded-lg px-4 py-3 transition-colors hover:bg-text-primary/5 [&::-webkit-details-marker]:hidden">
                        <span className="flex-1 font-medium">{section.title}</span>
                        <span className="text-sm text-text-tertiary">
                          {section.rooms.length} {section.rooms.length === 1 ? "room" : "rooms"}
                        </span>
                        <Chevron className="text-text-tertiary transition-transform group-open:rotate-180" />
                      </summary>

                      {section.rooms.length === 0 ? (
                        <p className="pb-4 text-sm text-text-secondary">No public rooms in this section yet.</p>
                      ) : (
                        <ul className="pb-3">
                          {section.rooms.map((room) => (
                            <li key={room.id} className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 py-2">
                              <span>
                                {room.readable ? (
                                  <Link href={`/writeups/${room.id}`} className="link">
                                    {room.title}
                                  </Link>
                                ) : (
                                  <span className="text-text-secondary">{room.title}</span>
                                )}
                              </span>
                              <span className="text-sm text-text-tertiary">
                                {room.difficulty}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </details>
                  ))}
                </div>
              </section>
          ))}
        </div>
      )}
    </div>
  );
}
