// Copies the public content from Supabase into the repo, so the public site needs neither Supabase nor an image host.
// Run with `npm run sync`, then commit the result. It only reads from Supabase, and uses the anon key on purpose.
import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: key } = process.env;
if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
const db = createClient(url, key);

const DATA_DIR = "src/data/content";
const NOTES_DIR = "content/writeups";
const IMAGES_DIR = "public/writeup-images";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const IMAGE_URL = new RegExp(
  `(?:https?://i\\.postimg\\.cc/|https?://i\\.ibb\\.co(?:\\.com)?/|${escapeRegex(url.replace(/\/$/, ""))}/storage/v1/object/public/)[^\\s"'<>\\[\\]]+?\\.(?:png|jpe?g|gif|webp)`,
  "gi",
);

async function all(table, columns, order, filter = (query) => query) {
  const rows = [];
  for (;;) {
    const { data, error } = await filter(db.from(table).select(columns))
      .order(order.column, { ascending: order.ascending })
      .order(order.tie ?? "id")
      .order("id")
      .range(rows.length, rows.length + 499);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}

async function download(target) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(target, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}

function isImage(bytes) {
  const hex = bytes.subarray(0, 4).toString("hex");
  return hex === "89504e47" || hex.startsWith("ffd8ff") || hex === "47494638" || hex === "52494646";
}

/** "https://i.postimg.cc/D0Wz307G/Shot-(1).png" -> "D0Wz307G-Shot-_1_.png" */
const fileNameFor = (target) =>
  decodeURIComponent(new URL(target).pathname).split("/").filter(Boolean).slice(-2).join("-").replace(/[^A-Za-z0-9._-]/g, "_");

/** Forum markup copied from imgbb does not render in Markdown. */
const fixForumImages = (text) =>
  text.replace(/\[url=[^\]]*\]\s*\[img\]([^[]+)\[\/img\]\s*\[\/url\]/gi, "[![]($1)]($1)").replace(/\[img\]([^[]+)\[\/img\]/gi, "![]($1)");

/** "[shot.png](https://postimg.cc/ID)" only links to a page; turn it into the image shown on that page. */
async function fixPageLinks(text) {
  const links = [...text.matchAll(/(?<!!)\[[^\]()]*\.(?:png|jpe?g|gif|webp)\]\((https:\/\/postimg\.cc\/\w+)\)/gi)];
  for (const [whole, page] of links) {
    try {
      const image = (await download(page)).toString("utf8").match(/https:\/\/i\.postimg\.cc\/\w+\/[^"'?<>\s]+\.(?:png|jpe?g|gif|webp)/i)?.[0];
      if (!image) throw new Error("no image on the page");
      text = text.replace(whole, `[![](${image})](${image})`);
    } catch (error) {
      warnings.push(`${page}: ${error.message}; link left as it is`);
    }
  }
  return text;
}

const warnings = [];
const byOrder = { column: "order_index", ascending: true };
// Some rows share an order_index; the older one goes first.
const byOrderThenAge = { ...byOrder, tie: "created_at" };
const isPublic = (query) => query.eq("is_public", true);

// Everything is fetched before anything is written, so a paused project cannot wipe the local copy.
const [profiles, projects, experience, paths, sections, rooms] = await Promise.all([
  all("profile", "id,name,bio,cv_url,linkedin_url,github_url,email,whatsapp,contact_note,terminal_lines", { column: "id", ascending: true }),
  all("projects", "id,title,description,type,status,url", byOrderThenAge, isPublic),
  all("experience", "id,company,role,type,period_start,period_end,location,description,skills", { column: "period_start", ascending: false }),
  all("wu_paths", "id,title,platform", byOrderThenAge),
  all("wu_sections", "id,path_id,title", byOrder),
  all("wu_rooms", "id,section_id,title,difficulty,tags,completed_at,content", byOrderThenAge, isPublic),
]);
const profile = profiles.find((row) => row.id === 1);
if (!profile || !paths.length || !rooms.length) throw new Error("Supabase returned no content; nothing was changed.");

const notes = new Map();
for (const room of rooms) {
  if (room.content?.trim()) notes.set(room.id, await fixPageLinks(fixForumImages(room.content)));
}

await Promise.all([DATA_DIR, NOTES_DIR, IMAGES_DIR].map((dir) => fs.mkdir(dir, { recursive: true })));

const images = [...new Set([...notes.values()].flatMap((text) => text.match(IMAGE_URL) ?? []))];
const local = new Map();
const queue = [...images];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let target = queue.pop(); target; target = queue.pop()) {
      const name = fileNameFor(target);
      const file = path.join(IMAGES_DIR, name);
      try {
        if (!(await fs.stat(file).catch(() => null))) {
          const bytes = await download(target);
          if (!isImage(bytes)) throw new Error("not an image");
          await fs.writeFile(file, bytes);
        }
        local.set(target, `/writeup-images/${name}`);
      } catch (error) {
        warnings.push(`${target}: ${error.message}; still loaded from its host`);
      }
    }
  }),
);

for (const [id, text] of notes) {
  const rewritten = text
    .replace(IMAGE_URL, (target) => local.get(target) ?? target)
    // The thumbnail used to link to its page on the image host; link to the full image instead.
    .replace(/(!\[[^\]]*\]\((\/writeup-images\/[^)\s]+)\)\]\()https?:\/\/(?:postimg\.cc|ibb\.co(?:\.com)?)\/[^)\s]*\)/g, "$1$2)");
  await fs.writeFile(path.join(NOTES_DIR, `${id}.md`), rewritten);
}

// A room that was made private or deleted must not stay published.
for (const file of await fs.readdir(NOTES_DIR)) {
  if (file.endsWith(".md") && !notes.has(file.slice(0, -3))) await fs.unlink(path.join(NOTES_DIR, file));
}

const save = (name, value) => fs.writeFile(path.join(DATA_DIR, `${name}.json`), `${JSON.stringify(value, null, 2)}\n`);
await save("profile", profile);
await save("projects", projects);
await save("experience", experience);
await save("writeups", {
  paths,
  sections,
  rooms: rooms.map(({ content: _content, ...room }) => ({ ...room, written: notes.has(room.id) })),
});

console.log(`${paths.length} paths, ${sections.length} sections, ${rooms.length} rooms, ${notes.size} writeups, ${local.size}/${images.length} images`);
for (const warning of warnings) console.warn(`WARNING ${warning}`);
