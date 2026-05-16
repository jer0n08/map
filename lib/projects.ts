import projectsData from "@/data/projects.json";

export type Project = {
  slug: string;
  title: string;
  description: string;
  stack: string[];
  hoverImage: string;
  images: string[];
};

const projects = projectsData as Project[];

export function getAllProjects() {
  return projects;
}

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
