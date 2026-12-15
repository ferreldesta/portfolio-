import content from "@/data/content/projects.json";

export interface Project {
  id: string;
  title: string;
  description: string | null;
  type: string | null;
  status: string | null;
  url: string | null;
}

export const projectTypeLabel: Record<string, string> = {
  security: "Security",
  competitive: "Competitive programming",
  dev: "Development",
  research: "Research",
};

export const projectStatusLabel: Record<string, string> = {
  active: "Active",
  completed: "Finished",
  wip: "In progress",
};

/** Public projects, from the copy that `npm run sync` writes. */
export function getProjects(): Project[] {
  return content;
}
