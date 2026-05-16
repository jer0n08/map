import { notFound } from "next/navigation";
import ProjectCloseButton from "@/components/projects/ProjectCloseButton";
import ProjectDetails from "@/components/projects/ProjectDetails";
import ProjectFullscreenShell from "@/components/projects/ProjectFullscreenShell";
import ProjectModal from "@/components/projects/ProjectModal";
import { getProjectBySlug } from "@/lib/projects";

type ModalProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ModalProjectPage({ params }: ModalProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <ProjectModal>
      <ProjectFullscreenShell className="md:pl-0">
        <ProjectDetails project={project} headerAction={<ProjectCloseButton />} />
      </ProjectFullscreenShell>
    </ProjectModal>
  );
}
