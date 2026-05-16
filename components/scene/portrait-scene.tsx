"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import HeroDepthMvp2 from "./hero-depth-mvp2";
import { TextFlip } from "@/components/ui/text-flip";

export default function PortraitScene() {
  const [frTime, setFrTime] = useState("--:--:--");
  const heroRef = useRef<HTMLElement | null>(null);
  const heroVisualRef = useRef<HTMLDivElement | null>(null);
  const heroRoleRef = useRef<HTMLHeadingElement | null>(null);
  const heroMetaRef = useRef<HTMLDivElement | null>(null);
  const aboutRef = useRef<HTMLElement | null>(null);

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

  useEffect(() => {
    const heroElement = heroRef.current;
    const heroVisualElement = heroVisualRef.current;
    const heroRoleElement = heroRoleRef.current;
    const heroMetaElement = heroMetaRef.current;
    const aboutElement = aboutRef.current;
    if (!heroElement || !heroVisualElement || !heroRoleElement || !heroMetaElement || !aboutElement) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: heroElement,
          start: "top top",
          end: "+=110%",
          scrub: 0.8,
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
        },
      })
        .fromTo(aboutElement, { yPercent: 128 }, { yPercent: 0, ease: "none" }, 0)
        .fromTo(
          heroVisualElement,
          { scale: 1, yPercent: 0, filter: "brightness(1) blur(0px)" },
          { scale: 0.84, yPercent: -10, filter: "brightness(0.5) blur(1px)", ease: "none" },
          0,
        )
        .fromTo(
          heroRoleElement,
          { scale: 1, yPercent: 0, opacity: 1 },
          { scale: 0.9, yPercent: -14, opacity: 0.58, ease: "none" },
          0,
        )
        .fromTo(
          heroMetaElement,
          { scale: 1, yPercent: 0, opacity: 1 },
          { scale: 0.94, yPercent: -10, opacity: 0.45, ease: "none" },
          0,
        );
    });

    return () => {
      context.revert();
    };
  }, []);

  return (
    <>
      <section ref={heroRef} className="relative isolate h-[100svh] w-full overflow-hidden bg-black will-change-transform">
        <div ref={heroVisualRef} className="absolute inset-0 z-0 will-change-transform">
          <section className="absolute inset-[-9%] z-0 will-change-transform">
            <HeroDepthMvp2 mode="strong" />
          </section>

          <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(0,0,0,0.42)_100%)]" />

          <div className="pointer-events-none absolute inset-x-0 top-[42%] z-30 -translate-y-1/2 overflow-visible mix-blend-difference">
            <h1 className="marquee-track text-[clamp(7rem,28vw,24rem)] font-medium leading-none tracking-[-0.04em] text-white/80 [font-family:var(--font-inter),sans-serif]">
              <span className="px-6">Jérome Nguyen ·</span>
              <span className="px-6">Jérome Nguyen ·</span>
              <span className="px-6">Jérome Nguyen ·</span>
              <span className="px-6">Jérome Nguyen ·</span>
            </h1>
          </div>
        </div>

        <div
          ref={heroMetaRef}
          className="pointer-events-none absolute inset-x-0 bottom-6 z-30 px-4 text-white/80 [font-family:var(--font-inter),sans-serif] md:bottom-10 md:px-8"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="origin-bottom-left">
              <p className="text-sm font-normal uppercase">BORDEAUX, FRANCE</p>
              <p className="mt-1 text-sm font-normal">{frTime}</p>
            </div>
            <h2
              ref={heroRoleRef}
              className="origin-bottom-right text-left text-[clamp(1.2rem,6vw,3rem)] font-light leading-tight md:text-right"
            >
              <TextFlip as={motion.span} className="block" interval={2.2}>
                <span>Développeur</span>
                <span>Graphic Design</span>
                <span>Webdesign</span>
              </TextFlip>
            </h2>
          </div>
        </div>
      </section>

      <section
        id="services"
        ref={aboutRef}
        className="relative z-30 min-h-[100svh] bg-[#f4f1ec] px-6 py-20 text-[#161616] will-change-transform md:px-10 md:py-28"
      >
        <div className="mx-auto grid w-full max-w-7xl gap-10 ">
          <div className="md:col-span-5">
            <h3 className="mt-4 text-[clamp(2.1rem,5vw,5.5rem)] font-medium leading-[1.02] tracking-[-0.03em] [font-family:var(--font-inter),sans-serif]">
             Salut, moi c'est Jérome.
              <br />Je design et développe des solutions web sur-mesure
            </h3>
          </div>

          <div className="md:col-span-7 md:pt-12">
            <p className="max-w-3xl text-[clamp(1.05rem,1.6vw,1.35rem)] font-normal leading-relaxed text-[#2f2b25] [font-family:var(--font-inter),sans-serif]">
             Je crée des expériences digitales sur-mesure, où design et développement avancent ensemble. L'objectif : Renforcer l'image de votre entreprise avec des interfaces cohérentes, une communication maîtrisée et des projets conçus pour durer. 
            </p>
      
          </div>
        </div>
      </section>

    </>
  );
}
