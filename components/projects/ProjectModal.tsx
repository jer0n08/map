"use client";

import gsap from "gsap";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

type ProjectModalProps = {
  children: React.ReactNode;
};

export default function ProjectModal({ children }: ProjectModalProps) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const bg = bgRef.current;
    const content = contentRef.current;
    if (!root || !bg || !content) return;

    const context = gsap.context(() => {
      gsap.set(bg, { autoAlpha: 1, scaleX: 0, transformOrigin: "right center" });
      gsap.set(content, { autoAlpha: 0 });

      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      timeline
        .to(bg, { scaleX: 1, duration: 0.8, ease: "power2.out" })
        .to(content, { autoAlpha: 1, duration: 0.25 }, "-=0.08");
    }, root);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.dispatchEvent(new Event("app:modal-open"));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        router.replace("/", { scroll: false });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      context.revert();
      document.body.style.overflow = previousOverflow;
      window.dispatchEvent(new Event("app:modal-close"));
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [router]);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[1200] lg:bg-black/70"
      role="dialog"
      aria-modal="true"
      onClick={() => router.replace("/", { scroll: false })}
    >
      <div
        ref={bgRef}
        className="absolute inset-0 z-0 bg-black will-change-transform lg:left-auto lg:right-0 lg:w-[80vw]"
        aria-hidden="true"
      />
      <div
        ref={contentRef}
        data-lenis-prevent="true"
        className="relative z-10 h-screen w-screen lg:ml-auto lg:h-screen lg:w-[80vw]"
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
