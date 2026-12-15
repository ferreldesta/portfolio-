import fs from "node:fs/promises";
import path from "node:path";
import content from "@/data/content/writeups.json";

export type Platform = "THM" | "HTB" | "CTF" | "Other";
export type Difficulty = "Easy" | "Medium" | "Hard" | "Insane";

export interface Room {
  id: string;
  title: string;
  difficulty: Difficulty | null;
  /** Public and has a written note, so it gets its own page. */
  readable: boolean;
}

export interface Section {
  id: string;
  title: string;
  rooms: Room[];
}

export interface Path {
  id: string;
  title: string;
  platform: Platform;
  sections: Section[];
  /** Rooms in the path. Paths that overlap another path only list the rooms not already covered there. */
  rooms: number;
  /** Rooms with a readable writeup. */
  writeups: number;
}

interface PathRow {
  id: string;
  title: string;
  platform: Platform;
}

interface SectionRow {
  id: string;
  path_id: string | null;
  title: string;
}

interface RoomRow {
  id: string;
  section_id: string;
  title: string | null;
  difficulty: Difficulty | null;
  tags: string[] | null;
  completed_at: string | null;
  /** Has a note in content/writeups. */
  written: boolean;
}

/**
 * Room titles are often stored with their section as a prefix
 * ("Burp Suite - Burp Suite: Repeater"); show only the room's own name.
 */
function roomLabel(title: string, sectionTitle: string) {
  const trimmed = title.trim();
  const prefix = `${sectionTitle.trim().toLowerCase()} - `;
  const withoutSection = trimmed.toLowerCase().startsWith(prefix) ? trimmed.slice(prefix.length).trim() : trimmed;
  const grouped = withoutSection.match(/^(.+?)\s+-\s+(.+)$/);
  return grouped ? grouped[2].trim() : withoutSection;
}

const pathRows = content.paths as PathRow[];
const sectionRows = content.sections as SectionRow[];
const roomRows = content.rooms as RoomRow[];

/** Every path with its sections and public rooms, from the copy that `npm run sync` writes. */
export function getWriteupPaths(): Path[] {
  return pathRows.map((row) => {
    const pathSections = sectionRows
      .filter((section) => section.path_id === row.id)
      .map((section) => {
        const sectionRooms = roomRows
          .filter((room) => room.section_id === section.id)
          .map((room) => ({
            id: room.id,
            title: roomLabel(room.title ?? "", section.title),
            difficulty: room.difficulty,
            readable: room.written,
          }));

        return { id: section.id, title: section.title, rooms: sectionRooms };
      });

    return {
      id: row.id,
      title: row.title,
      platform: row.platform,
      sections: pathSections,
      rooms: pathSections.reduce((sum, section) => sum + section.rooms.length, 0),
      writeups: pathSections.reduce((sum, section) => sum + section.rooms.filter((room) => room.readable).length, 0),
    };
  });
}

export const roomIds = roomRows.map((room) => room.id);

/** One public room with its note, or null when there is no such room. */
export async function getRoom(id: string) {
  const room = roomRows.find((row) => row.id === id);
  if (!room) return null;

  return {
    ...room,
    title: room.title ?? "",
    section: sectionRows.find((section) => section.id === room.section_id)?.title ?? null,
    content: room.written ? await fs.readFile(path.join(process.cwd(), "content", "writeups", `${room.id}.md`), "utf8") : null,
  };
}

export const platformName: Record<Platform, string> = {
  THM: "TryHackMe",
  HTB: "Hack The Box",
  CTF: "CTF",
  Other: "Other",
};
