"use client";

import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { TextFlip } from "@/components/ui/text-flip";

export default function HeroNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [frTime, setFrTime] = useState("--:--:--");
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileLinksRef = useRef<HTMLUListElement | null>(null);
  const mobileMetaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    const updateTime = () => {
      setFrTime(formatter.format(new Date()));
    };

    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) return;

    const mobileMenu = mobileMenuRef.current;
    const mobileLinks = mobileLinksRef.current?.querySelectorAll("li");
    const mobileMeta = mobileMetaRef.current;
    if (!mobileMenu || !mobileLinks?.length || !mobileMeta) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const context = gsap.context(() => {
      gsap.set(mobileLinks, { x: -18, autoAlpha: 0 });
      gsap.set(mobileMeta, { y: 10, autoAlpha: 0 });

      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (prefersReducedMotion) {
        timeline.fromTo(mobileMenu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18, ease: "power1.out" });
      } else {
        timeline.fromTo(
          mobileMenu,
          { clipPath: "inset(0% 0% 100% 0%)", WebkitClipPath: "inset(0% 0% 100% 0%)", autoAlpha: 1 },
          { clipPath: "inset(0% 0% 0% 0%)", WebkitClipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power2.out" },
        );
      }

      timeline
        .to(mobileLinks, { x: 0, autoAlpha: 1, stagger: 0.08, duration: 0.3 }, "-=0.1")
        .to(mobileMeta, { y: 0, autoAlpha: 1, duration: 0.25 }, "-=0.08");
    }, mobileMenuRef);

    return () => {
      context.revert();
    };
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[999] px-6 pt-4 md:px-10 md:pt-6 ${menuOpen ? "mix-blend-normal" : "mix-blend-difference"}`}
    >
      <div className="mx-auto w-full max-w-8xl ">
        <nav className="relative z-[1001] flex items-center justify-between">
          <a
            href="#"
            className={`text-sm font-medium tracking-[0.1em] [font-family:var(--font-inter),sans-serif] md:text-base ${menuOpen ? "text-black" : "text-white"}`}
          >
            JEROME NGUYEN
          </a>

          <ul
            className="hidden items-center gap-10 text-base uppercase tracking-[0.08em] text-white [font-family:var(--font-inter),sans-serif] md:flex md:text-sm"
          >
            <li>
              <a href="#services" className="transition hover:text-white/70">
                Services
              </a>
            </li>
            <li>
              <a href="#work" className="transition hover:text-white/70">
                Work
              </a>
            </li>
            <li>
              <a href="#contact" className="transition hover:text-white/70">
                Contact
              </a>
            </li>
          </ul>

          <button
            type="button"
            className={`inline-flex h-10 w-10 items-center justify-center md:hidden ${menuOpen ? "text-black" : "text-white"}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <span className="sr-only">Menu</span>
            <span className="relative block h-3.5 ">
              <span
                className={`absolute left-0 top-0 block h-[2px] w-5 bg-current transition-transform duration-300 ${menuOpen ? "translate-y-[6px] rotate-45" : ""}`}
              />
              <span
                className={`absolute left-0 top-[6px] block h-[2px] w-5 bg-current transition-opacity duration-250 ${menuOpen ? "opacity-0" : "opacity-100"}`}
              />
              <span
                className={`absolute left-0 top-[12px] block h-[2px] w-5 bg-current transition-transform duration-300 ${menuOpen ? "-translate-y-[6px] -rotate-45" : ""}`}
              />
            </span>
          </button>
        </nav>
      </div>

      {menuOpen ? (
        <div ref={mobileMenuRef} id="mobile-menu" className="fixed inset-0 z-[998] bg-white px-6 pt-24 [will-change:clip-path] md:hidden">

          <ul
            ref={mobileLinksRef}
            className="mt-16 flex flex-col gap-8 text-3xl uppercase tracking-[0.06em] text-black [font-family:var(--font-inter),sans-serif]"
          >
            <li>
              <a href="#services" className="block" onClick={() => setMenuOpen(false)}>
                Services
              </a>
            </li>
            <li>
              <a href="#work" className="block" onClick={() => setMenuOpen(false)}>
                Work
              </a>
            </li>
            <li>
              <a href="#contact" className="block" onClick={() => setMenuOpen(false)}>
                Contact
              </a>
            </li>
          </ul>

          <div
            ref={mobileMetaRef}
            className="pointer-events-none absolute inset-x-0 bottom-6 z-30 px-4 text-black/80 [font-family:var(--font-inter),sans-serif]"
          >
            <div className="flex flex-col gap-3">
              <div className="origin-bottom-left">
                <p className="text-sm font-normal uppercase">BORDEAUX, FRANCE</p>
                <p className="mt-1 text-sm font-normal">{frTime}</p>
              </div>
              <h2 className="origin-bottom-left text-left text-[clamp(1.2rem,6vw,3rem)] font-light leading-tight">
                <TextFlip className="block" interval={2.2}>
                  <span>Développeur</span>
                  <span>Graphic Design</span>
                  <span>Webdesign</span>
                </TextFlip>
              </h2>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
