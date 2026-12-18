/**
 * The chapters of the home page, in reading order. The section numbers, the chapter name in the header and the
 * rail on the right all read from this list, so they always agree.
 */
export const chapters = [
  { id: "record", label: "Track record" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "writeups", label: "Writeups" },
  { id: "contact", label: "Contact" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

/** "01", "02", ... for a chapter id. */
export const chapterNumber = (id: string) => {
  const index = chapters.findIndex((chapter) => chapter.id === id);
  return index < 0 ? "" : String(index + 1).padStart(2, "0");
};
