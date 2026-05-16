"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { Project } from "@/lib/projects";

type ProjectDetailsProps = {
  project: Project;
  headerAction?: React.ReactNode;
};

export default function ProjectDetails({ project, headerAction }: ProjectDetailsProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [isOpening, setIsOpening] = useState(true);

  useLayoutEffect(() => {
    setIsOpening(true);

    const root = rootRef.current;
    if (!root) return;

    const textItems = root.querySelectorAll<HTMLElement>("[data-anim='text']");
    const imageItems = root.querySelectorAll<HTMLElement>("[data-anim='image']");

    const context = gsap.context(() => {
      gsap.set(textItems, { y: 22, autoAlpha: 0 });
      gsap.set(imageItems, { y: 36, autoAlpha: 0 });

      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

      timeline
        .fromTo(root, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: "power4.out" })
        .to(textItems, { y: 0, autoAlpha: 1, stagger: 0.1, duration: 0.45 }, "-=0.12")
        .to(imageItems, { y: 0, autoAlpha: 1, stagger: 0.14, duration: 0.55 }, "-=0.08")
        .add(() => {
          setIsOpening(false);
        });
    }, root);

    return () => {
      context.revert();
    };
  }, [project.slug]);

  return (
    <section ref={rootRef} className="text-white [font-family:var(--font-inter),sans-serif] px-6 lg:pl-0 lg:pr-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10 lg:min-h-[calc(100vh-14rem)]">
        <div
          className={`order-2 h-full space-y-4 lg:order-1 lg:max-h-none ${isOpening ? "lg:overflow-y-hidden" : "lg:overflow-y-auto"}`}
        >
          {project.images.map((image, index) => (
            <img
              key={`${project.slug}-${index}`}
              src={image}
              alt={`${project.title} visual ${index + 1}`}
              className="h-auto w-full object-cover"
              data-anim="image"
              loading="lazy"
            />
          ))}
        </div>

        <div className="order-1 space-y-6 lg:order-2 lg:sticky lg:top-0 lg:self-start">
          <header className="space-y-4" data-anim="text">
            <div className="flex items-center justify-between gap-4 pt-6 lg:pt-20">
              <h1 className="text-[clamp(2rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">{project.title}</h1>
              {headerAction ? <div className="shrink-0 pt-1">{headerAction}</div> : null}
            </div>
            <p className="max-w-3xl text-[clamp(1rem,1.5vw,1.25rem)] leading-relaxed text-white/82">{project.description}</p>
          </header>

          <div className="flex flex-wrap gap-2" data-anim="text">
            {project.stack.map((item) => (
              <span
                key={item}
                className="inline-flex rounded-full border border-white/30 px-3 py-1 text-xs uppercase tracking-[0.12em] text-white/85"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
