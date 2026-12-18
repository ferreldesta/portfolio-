import content from "@/data/content/projects.json";

export interface EvidenceScreenshot {
  title: string;
  image: string;
  width: number;
  height: number;
  source: string;
}

interface ProjectEvidence {
  summary: string;
  screenshots: EvidenceScreenshot[];
}

export interface Project {
  id: string;
  title: string;
  description: string | null;
  type: string | null;
  status: string | null;
  url: string | null;
  evidence?: ProjectEvidence;
}

const evidenceByProjectId: Record<string, ProjectEvidence> = {
  "02afe4e8-bba2-4d7c-8902-7efd04650fd9": {
    summary:
      "I verified that a required Semgrep check blocks pull requests when it detects new ERROR findings. I also tested finding-based failures in Gitleaks and both Trivy jobs, then restored their report-only mode.",
    screenshots: [
      {
        title: "Semgrep gate — exit 1",
        image: "/project-evidence/juice-shop/01-semgrep-gate-failure.png",
        width: 4013,
        height: 2284,
        source: "https://github.com/ferreldesta/juice-shop-devsecops/actions/runs/50043075326/job/154269995870",
      },
      {
        title: "Gitleaks — exit 2",
        image: "/project-evidence/juice-shop/02-gitleaks-failure.png",
        width: 4050,
        height: 2284,
        source: "https://github.com/ferreldesta/juice-shop-devsecops/actions/runs/50130725790/job/154577023505",
      },
      {
        title: "Trivy filesystem — exit 2",
        image: "/project-evidence/juice-shop/03-trivy-filesystem-failure.png",
        width: 4050,
        height: 2284,
        source: "https://github.com/ferreldesta/juice-shop-devsecops/actions/runs/50130725790/job/154577023235",
      },
      {
        title: "Trivy image — exit 2",
        image: "/project-evidence/juice-shop/04-trivy-image-failure.png",
        width: 4050,
        height: 2284,
        source: "https://github.com/ferreldesta/juice-shop-devsecops/actions/runs/50130725790/job/154577022765",
      },
      {
        title: "Required check — merge blocked",
        image: "/project-evidence/juice-shop/05-required-check-blocks-merge.png",
        width: 4050,
        height: 2090,
        source: "https://github.com/ferreldesta/juice-shop-devsecops/pull/13",
      },
    ],
  },
};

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
  return content.map((project) => ({
    ...project,
    evidence: evidenceByProjectId[project.id],
  }));
}
