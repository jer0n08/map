"use client";

import Lenis from "lenis";
import { useEffect } from "react";

type LenisProviderProps = {
  children: React.ReactNode;
};

export default function LenisProvider({ children }: LenisProviderProps) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1.2,
    });

    let rafId = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };

    const onModalOpen = () => {
      lenis.stop();
    };

    const onModalClose = () => {
      lenis.start();
    };

    rafId = window.requestAnimationFrame(raf);
    window.addEventListener("app:modal-open", onModalOpen);
    window.addEventListener("app:modal-close", onModalClose);

    return () => {
      window.removeEventListener("app:modal-open", onModalOpen);
      window.removeEventListener("app:modal-close", onModalClose);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
