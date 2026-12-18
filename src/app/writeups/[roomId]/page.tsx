import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Link } from "next-view-transitions";
import { notFound } from "next/navigation";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowRight } from "@/components/Icons";
import { getRoom, roomIds } from "@/lib/writeups";

interface RoomPageProps {
  params: Promise<{ roomId: string }>;
}

const markdown: Components = {
  h1: ({ children }) => <h2 className="mb-4 mt-12 text-2xl font-semibold tracking-tight">{children}</h2>,
  h2: ({ children }) => <h2 className="mb-4 mt-12 text-2xl font-semibold tracking-tight">{children}</h2>,
  h3: ({ children }) => <h3 className="mb-3 mt-10 text-xl font-semibold">{children}</h3>,
  h4: ({ children }) => <h4 className="mb-2 mt-8 font-semibold">{children}</h4>,
  p: ({ children }) => <p className="mb-5 text-text-secondary">{children}</p>,
  ul: ({ children }) => <ul className="mb-5 list-disc space-y-1.5 pl-6 text-text-secondary marker:text-text-muted">{children}</ul>,
  ol: ({ children }) => <ol className="mb-5 list-decimal space-y-1.5 pl-6 text-text-secondary marker:text-text-muted">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-text-primary">{children}</strong>,
  code: ({ children }) => (
    <code className="rounded-md bg-surface-raised px-1.5 py-0.5 font-mono text-[0.875em] text-text-primary">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="mb-6 overflow-x-auto rounded-xl border border-border bg-surface p-4 font-mono text-sm leading-relaxed [&_code]:bg-transparent [&_code]:p-0">
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-5 border-l-2 border-border bg-surface py-3 pl-5 pr-4 [&_p]:mb-0">{children}</blockquote>
  ),
  table: ({ children }) => (
    <div className="mb-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b border-border bg-surface px-3 py-2 text-left font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-b border-border/60 px-3 py-2 text-text-secondary">{children}</td>,
  // Writeup images have no known dimensions, so next/image is not used here.
  // eslint-disable-next-line @next/next/no-img-element
  img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" className="my-6 max-w-full rounded-xl border border-border" />,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer" className="link text-text-primary">
      {children}
    </a>
  ),
  hr: () => <hr className="my-10 border-border" />,
};

// Every room is built ahead of time from the repo; any other id is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return roomIds.map((roomId) => ({ roomId }));
}

export async function generateMetadata({ params }: RoomPageProps): Promise<Metadata> {
  const { roomId } = await params;
  const room = await getRoom(roomId);
  return { title: room?.title ? `${room.title} | Writeups` : "Writeup" };
}

export default async function WriteupRoomPage({ params }: RoomPageProps) {
  const { roomId } = await params;
  const room = await getRoom(roomId);
  if (!room) notFound();

  const meta = [room.section, room.difficulty, room.completed_at ? `Finished ${room.completed_at}` : null].filter(Boolean);
  const tags: string[] = room.tags ?? [];

  return (
    <article className="container-page pb-24 md:pb-32">
      <header className="mx-auto max-w-3xl pt-10 md:pt-16">
        <Link
          href="/writeups"
          className="glass-pill group inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-text-secondary hover:text-text-primary"
        >
          <ArrowRight className="rotate-180 transition-transform duration-500 group-hover:-translate-x-1" /> All writeups
        </Link>
        <h1 className="mt-10 text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.04em]">
          <span className="ln">
            <span>{room.title}</span>
          </span>
        </h1>
        <p className="eyebrow hero-fade mt-6" style={{ "--d": "500ms" } as CSSProperties}>
          {meta.join(" · ")}
        </p>
        {tags.length > 0 ? (
          <ul className="hero-fade mt-5 flex flex-wrap gap-2" style={{ "--d": "700ms" } as CSSProperties} aria-label="Tags">
            {tags.map((tag) => (
              <li key={tag} className="chip">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      <div
        className="soft-in mx-auto mt-12 max-w-3xl border-t border-text-primary/10 pt-12 text-[1.0625rem] [&>*:first-child]:mt-0"
        style={{ "--d": "900ms" } as CSSProperties}
      >
        {room.content ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdown}>
            {room.content}
          </ReactMarkdown>
        ) : (
          <p className="text-text-secondary">This writeup is still being written.</p>
        )}
      </div>
    </article>
  );
}
