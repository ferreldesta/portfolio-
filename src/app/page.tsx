import type { CSSProperties, ReactNode } from "react";
import { Link } from "next-view-transitions";
import { ContactForm } from "@/components/ContactForm";
import { CopyEmail } from "@/components/CopyEmail";
import { ArrowRight, ArrowUpRight, Download } from "@/components/Icons";
import { DecryptText } from "@/components/motion/DecryptText";
import { RiseText } from "@/components/motion/RiseText";
import { LocalTime } from "@/components/motion/LocalTime";
import { Magnetic } from "@/components/motion/Magnetic";
import { ScrollLitText } from "@/components/motion/ScrollLitText";
import { Sky } from "@/components/motion/Sky";
import { SocialLinks } from "@/components/SiteFooter";
import { buttonBase, buttonSizes, buttonVariants } from "@/components/ui/Button";
import { chapterNumber, chapters } from "@/data/chapters";
import {
  awards,
  certifications,
  education,
  languages,
  location,
  teaching,
  topSkills,
} from "@/data/highlights";
import { getExperience, type Experience } from "@/lib/experience";
import { getProfile } from "@/lib/profile";
import { getProjects, projectStatusLabel, projectTypeLabel, type Project } from "@/lib/projects";
import { getWriteupPaths, type Path } from "@/lib/writeups";

/** Position in a staggered group: each step waits a little longer before it rises. */
const step = (i: number) => ({ "--i": i }) as CSSProperties;

const primaryButton = `${buttonBase} ${buttonVariants.primary} ${buttonSizes.lg}`;
const outlineButton = `${buttonBase} ${buttonVariants.outline} ${buttonSizes.lg}`;

// Full class names, so Tailwind finds them in the source and keeps them in the build.
const washes = {
  blue: "wash wash-blue",
  royal: "wash wash-royal",
  "blue-left": "wash wash-blue wash-left",
  "royal-left": "wash wash-royal wash-left",
} as const;

const totalChapters = String(chapters.length).padStart(2, "0");

/**
 * Every chapter after the hero opens the same way: its number and a drawn rule, a large title whose letters rise
 * into place, and a short lead on the right. A huge outlined numeral drifts behind it against the scroll, and a
 * soft wash of light or royal blue carries the palette down the page.
 */
function Section({
  id,
  title,
  lead,
  transitionName,
  tone,
  backdrop,
  children,
}: {
  id: string;
  title: string;
  lead?: ReactNode;
  transitionName?: string;
  /** Which colour washes behind the section, and from which side. */
  tone?: keyof typeof washes;
  /** Something drawn behind the whole section instead of a wash, such as a sky. */
  backdrop?: ReactNode;
  children: ReactNode;
}) {
  const wash = tone ? washes[tone] : "";
  const number = chapterNumber(id);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`chapter relative isolate ${wash}`}>
      {backdrop}
      <span aria-hidden className="chapter-num" data-parallax="0.22">
        {number}
      </span>
      <div className="container-page py-24 md:py-36">
        <header className="mb-14 grid gap-8 md:mb-20 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <p className="kicker rv">
              <span>{number}</span>
              <i aria-hidden />
              <span className="text-text-muted">{totalChapters}</span>
            </p>
            <h2
              id={`${id}-title`}
              className="section-title mt-6 w-fit"
              style={transitionName ? { viewTransitionName: transitionName } : undefined}
            >
              <RiseText text={title} />
            </h2>
          </div>
          {lead ? (
            <div className="rv text-lg text-text-secondary lg:col-span-4 lg:pb-3" style={step(2)}>
              {lead}
            </div>
          ) : null}
        </header>
        {children}
      </div>
    </section>
  );
}

/** A small uppercase label at the head of a card or a group. */
function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h3 className={`label ${className}`}>{children}</h3>;
}

function Chip({ children }: { children: ReactNode }) {
  return <li className="chip">{children}</li>;
}

function ExperienceItem({ item, index }: { item: Experience; index: number }) {
  return (
    <li className="rv timeline-row grid gap-x-10 gap-y-3 py-10 md:grid-cols-[13rem_1fr] md:py-12" style={step(index % 3)}>
      <div className="font-mono text-xs uppercase leading-relaxed tracking-[0.14em] text-text-tertiary">
        <p className="text-text-secondary">{item.period}</p>
        <p className="mt-1">
          {item.duration}
          {item.location ? ` · ${item.location}` : null}
        </p>
      </div>
      <div>
        <h3 className="wipe text-2xl font-medium leading-snug tracking-[-0.025em] md:text-[2rem]">{item.role}</h3>
        <p className="mt-2 font-medium text-accent-text">
          {item.company}
          {item.type ? <span className="font-normal text-text-tertiary"> · {item.type.toLowerCase()}</span> : null}
        </p>
        {item.description
          ? item.description
              .split(/\n+/)
              .filter(Boolean)
              .map((paragraph) => (
                <p key={paragraph} className="mt-4 max-w-2xl text-text-secondary">
                  {paragraph}
                </p>
              ))
          : null}
        {item.skills.length > 0 ? (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Skills">
            {item.skills.map((skill) => (
              <Chip key={skill}>{skill}</Chip>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

function ProjectEntry({ project, index }: { project: Project; index: number }) {
  const kind = projectTypeLabel[project.type ?? ""];
  const status = projectStatusLabel[project.status ?? ""];

  return (
    <li className="rv lux-card p-7 md:p-12">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-xs tracking-[0.2em] text-text-muted">P.{String(index + 1).padStart(2, "0")}</span>
        {kind ? <span className="chip chip-accent">{kind}</span> : null}
        {status ? <span className="chip">{status}</span> : null}
      </div>
      <h3 className="wipe mt-6 text-3xl font-medium tracking-[-0.035em] md:text-5xl">{project.title}</h3>
      {project.description ? (
        <p className="mt-5 line-clamp-3 max-w-2xl text-lg text-text-secondary">{project.description}</p>
      ) : null}
      {project.url ? (
        <a href={project.url} target="_blank" rel="noreferrer" className={`${primaryButton} group mt-8`}>
          {project.url.includes("github.com") ? "View on GitHub" : "Open project"}
          <ArrowUpRight className="btn-arrow-diag" />
        </a>
      ) : null}
    </li>
  );
}

function PathRow({ path, index }: { path: Path; index: number }) {
  return (
    <li className="rv" style={step(index % 4)}>
      <Link
        href={`/writeups#${path.id}`}
        className="path-row group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-6 md:grid-cols-[4rem_1fr_auto_2rem] md:py-7"
      >
        <span className="font-mono text-xs text-text-muted">{String(index + 1).padStart(2, "0")}</span>
        <span className="row-title text-xl font-medium tracking-[-0.02em] md:text-3xl">{path.title}</span>
        <span className="font-mono text-xs uppercase tracking-[0.12em] text-text-tertiary">
          {path.rooms} rooms
          {path.writeups > 0 ? ` · ${path.writeups} ${path.writeups === 1 ? "writeup" : "writeups"}` : null}
        </span>
        <ArrowRight className="row-arrow hidden text-text-secondary md:block" />
      </Link>
    </li>
  );
}

// The length of a current job grows over time, so the page is rebuilt daily.
export const revalidate = 86400;

export default function Home() {
  const profile = getProfile();
  const experience = getExperience();
  const paths = getWriteupPaths();
  const projects = getProjects();

  const current = experience.find((item) => item.current);
  // The legal name in brackets ("Defenxor (PT ...)") is too long for the opening sentence.
  const employer = current?.company.replace(/\s*\(.*\)\s*$/, "");
  const skills = Array.from(new Set([...topSkills, ...experience.flatMap((item) => item.skills)]));
  const city = location.split(",")[0];

  // The surname takes the second line of the headline, set in the italic.
  const words = profile.name.split(/\s+/);
  const lead = words.length > 1 ? words.slice(0, -1).join(" ") : profile.name;
  const surname = words.length > 1 ? words[words.length - 1] : null;

  const podiums = awards.filter((award) => award.place !== "Finalist").length;
  const rooms = paths.reduce((sum, path) => sum + path.rooms, 0);
  const writeups = paths.reduce((sum, path) => sum + path.writeups, 0);

  const figures = [
    {
      value: awards.length,
      label: "Contest finals and podiums",
      note: `${podiums} podiums, ${awards.length - podiums} finals`,
    },
    {
      value: paths.length,
      label: "TryHackMe learning paths",
      note: `${rooms} rooms, ${writeups} ${writeups === 1 ? "writeup" : "writeups"}`,
    },
    { value: teaching.labStudents, label: "Students mentored", note: "In the FILKOM lab" },
    { value: certifications.length, label: "Certifications", note: "TryHackMe and Cisco CCNA" },
  ];

  const facts = [
    { label: "Studying", value: `${education.degree}, ${education.school}` },
    { label: "Based in", value: location },
    { label: "Languages", value: languages },
  ];

  return (
    <>
      {/*
        The one bold thing on the page: a live sky behind the name. It runs under the header and melts into the
        ground at its foot, so it has no edge. The name rises line by line out of its own window.
      */}
      <section aria-label="Introduction" className="hero relative isolate -mt-[4.5rem] pt-[4.5rem]">
        <Sky />
        <div
          data-hero-copy
          className="container-page flex min-h-[calc(100svh-4.5rem)] flex-col justify-end pb-[14vh] pt-24 md:pb-[16vh]"
        >
          <p className="eyebrow hero-fade" style={{ "--d": "150ms" } as CSSProperties}>
            Security analyst{employer ? ` · ${employer}` : null} · {city}
          </p>

          <h1 aria-label={profile.name} className="hero-title mt-7">
            <span className="ln">
              <span style={step(0)}>
                <DecryptText text={lead} delay={500} />
              </span>
            </span>
            {surname ? (
              <span className="ln">
                <span style={step(1)}>
                  <em aria-hidden>{surname}</em>
                </span>
              </span>
            ) : null}
          </h1>

          <div className="mt-10 grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <p
              className="hero-fade text-lg leading-relaxed text-text-secondary md:text-xl md:leading-relaxed lg:col-span-7"
              style={{ "--d": "1000ms" } as CSSProperties}
            >
              <span className="hl">Security analyst intern{employer ? ` at ${employer}` : null}</span> and Computer
              Science student at Universitas Brawijaya. I compete in programming contests, set and judge problems for
              them, and teach algorithms.
            </p>

            <div
              className="hero-fade flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end"
              style={{ "--d": "1250ms" } as CSSProperties}
            >
              <Magnetic>
                <a href="#contact" className={`${primaryButton} group`}>
                  Get in touch <ArrowRight className="btn-arrow" />
                </a>
              </Magnetic>
              {profile.cvUrl ? (
                <a href={profile.cvUrl} target="_blank" rel="noreferrer" className={outlineButton}>
                  <Download /> Download CV
                </a>
              ) : null}
              <SocialLinks profile={profile} className="ml-1" />
            </div>
          </div>
        </div>

        <div aria-hidden className="container-page pointer-events-none absolute inset-x-0 bottom-6 hidden md:block">
          <span className="scroll-cue">
            <i />
            Scroll
          </span>
        </div>
      </section>

      <Section
        id="record"
        title="Track record"
        tone="royal-left"
        lead={<p>Contests, learning paths and teaching, counted.</p>}
      >
        <dl className="kpis rv">
          {figures.map((figure, i) => (
            <div key={figure.label} className="kpi" style={step(i)}>
              <dt className="sr-only">{figure.label}</dt>
              <dd>
                <span className="kpi-figure count" data-value={figure.value}>
                  {figure.value}
                </span>
                <span className="kpi-label">
                  {figure.label}
                  <small>{figure.note}</small>
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 grid gap-6 md:grid-cols-12">
          <div className="rv lux-card p-7 md:col-span-7 md:p-9">
            <Label>Contests</Label>
            <ul className="mt-5">
              {awards.map((award) => (
                <li key={award.event} className="nudge list-row grid grid-cols-[6rem_1fr] items-baseline gap-3">
                  <span
                    className={`font-mono text-xs uppercase tracking-[0.1em] ${award.place === "Finalist" ? "text-text-tertiary" : "text-third-text"}`}
                  >
                    {award.place}
                  </span>
                  <span className="nudge-text">{award.event}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rv lux-card p-7 md:col-span-5 md:p-9" style={step(1)}>
            <Label>Certifications</Label>
            <ul className="mt-5">
              {certifications.map((name) => (
                <li key={name} className="nudge list-row">
                  <span className="nudge-text">{name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="about" title="About" tone="blue">
        <ScrollLitText
          text={profile.bio}
          className="max-w-4xl text-xl leading-[1.5] tracking-[-0.01em] md:text-[1.75rem] md:leading-[1.45]"
        />

        <dl className="mt-16 grid border-t border-text-primary/10 md:grid-cols-3">
          {facts.map((fact, i) => (
            <div key={fact.label} className="rv fact" style={step(i)}>
              <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-text-tertiary">{fact.label}</dt>
              <dd className="mt-3 text-lg leading-snug">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid gap-6 md:grid-cols-12">
          {profile.focus.length > 0 ? (
            <div className="rv lux-card p-7 md:col-span-5 md:p-9">
              <Label>Working on now</Label>
              <ul className="mt-5">
                {profile.focus.map((item) => (
                  <li key={item} className="list-row text-text-secondary">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div
            className={`rv lux-card p-7 md:p-9 ${profile.focus.length > 0 ? "md:col-span-7" : "md:col-span-12"}`}
            style={step(1)}
          >
            <Label>Skills</Label>
            <ul className="mt-5 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Chip key={skill}>{skill}</Chip>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section
        id="experience"
        title="Experience"
        tone="royal-left"
        lead={<p>Work, teaching and the contests I help run.</p>}
      >
        {experience.length > 0 ? (
          <ol className="timeline">
            {experience.map((item, i) => (
              <ExperienceItem key={item.id} item={item} index={i} />
            ))}
          </ol>
        ) : (
          <p className="text-text-secondary">Experience will be listed here once it is added.</p>
        )}
      </Section>

      <Section id="projects" title="Projects" tone="blue" lead={<p>Things I have built or am building.</p>}>
        {projects.length > 0 ? (
          <ul className="space-y-8">
            {projects.map((project, i) => (
              <ProjectEntry key={project.id} project={project} index={i} />
            ))}
          </ul>
        ) : (
          <p className="text-lg">
            Nothing public yet. The{" "}
            <Link href="/writeups" className="link">
              writeups
            </Link>{" "}
            show the work in the meantime.
          </p>
        )}
      </Section>

      {paths.length > 0 ? (
        <Section
          id="writeups"
          title="Writeups"
          tone="royal"
          transitionName="writeups-title"
          lead={
            <>
              <p>Notes from the TryHackMe paths I have finished.</p>
              <Link href="/writeups" className={`${primaryButton} group mt-6`}>
                Read the writeups <ArrowRight className="btn-arrow" />
              </Link>
            </>
          }
        >
          <ul className="path-list">
            {paths.map((path, i) => (
              <PathRow key={path.id} path={path} index={i} />
            ))}
          </ul>
        </Section>
      ) : null}

      <Section
        id="contact"
        title="Get in touch"
        backdrop={<Sky rise />}
        lead={<p>{profile.contactNote ?? "Write to me about SOC work, web security, or a contest you're running."}</p>}
      >
        <div className="grid gap-12 md:grid-cols-12 md:gap-10">
          <div className="rv md:col-span-5">
            <LocalTime place={city} />
            <div className="mt-8 space-y-3">
              {profile.email ? <CopyEmail email={profile.email} /> : null}
              {profile.whatsapp ? (
                <p className="text-sm text-text-secondary">
                  WhatsApp:{" "}
                  <a
                    href={`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="link"
                  >
                    {profile.whatsapp}
                  </a>
                </p>
              ) : null}
            </div>
            <SocialLinks profile={profile} className="-ml-2.5 mt-6" />
          </div>
          <div className="rv lux-card p-7 md:col-span-7 md:p-10" style={step(1)}>
            <ContactForm />
          </div>
        </div>
      </Section>
    </>
  );
}
