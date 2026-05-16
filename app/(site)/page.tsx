import PortraitScene from "@/components/scene/portrait-scene";
import ProjectScrollRestorer from "@/components/projects/ProjectScrollRestorer";
import CapabilitiesSection from "@/components/scene/sections/CapabilitiesSection";
import WorkSection from "@/components/scene/sections/WorkSection";
import ContactSection from "@/components/scene/sections/ContactSection";
import ProcessSection from "@/components/scene/sections/ProcessSection";
import TestimonialsSection from "@/components/scene/sections/TestimonialsSection";
import { getProjectBySlug } from "@/lib/projects";

type HomeProps = {
  searchParams: Promise<{ project?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { project } = await searchParams;
  const hasProject = Boolean(project && getProjectBySlug(project));

  return (
    <main>
      <ProjectScrollRestorer hasProject={hasProject} />
      <PortraitScene />
      <CapabilitiesSection />
      <WorkSection />
      <ContactSection />
      <ProcessSection />
      <TestimonialsSection />
    </main>
  );
}
