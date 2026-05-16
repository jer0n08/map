import ProjectCloseButton from "@/components/projects/ProjectCloseButton";
import ProjectDetails from "@/components/projects/ProjectDetails";
import ProjectFullscreenShell from "@/components/projects/ProjectFullscreenShell";
import ProjectModal from "@/components/projects/ProjectModal";
import { getProjectBySlug } from "@/lib/projects";

type ModalHomePageProps = {
  searchParams: Promise<{ project?: string }>;
};

export default async function ModalHomePage({ searchParams }: ModalHomePageProps) {
  const { project } = await searchParams;
  const currentProject = project ? getProjectBySlug(project) : null;

  if (!currentProject) {
    return null;
  }

  return (
    <ProjectModal>
      <ProjectFullscreenShell className="">
        <ProjectDetails project={currentProject} headerAction={<ProjectCloseButton />} />
      </ProjectFullscreenShell>
    </ProjectModal>
  );
}
