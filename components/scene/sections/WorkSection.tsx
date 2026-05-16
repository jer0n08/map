import WorkHoverReveal from "./WorkHoverReveal";
import { getAllProjects } from "@/lib/projects";

export default function WorkSection() {
  const projects = getAllProjects();

  return (
    <section id="work" className="relative bg-black px-6 text-white md:px-10 ">
      <div className="w-full">
        <WorkHoverReveal items={projects} />
      </div>
    </section>
  );
}
