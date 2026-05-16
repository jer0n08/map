"use client";

import { useEffect } from "react";
import { PROJECT_SCROLL_RESTORE_KEY, PROJECT_SCROLL_Y_KEY } from "@/components/projects/project-scroll-state";

type ProjectScrollRestorerProps = {
  hasProject: boolean;
};

export default function ProjectScrollRestorer({ hasProject }: ProjectScrollRestorerProps) {

  useEffect(() => {
    if (hasProject) {
      return;
    }

    const shouldRestore = sessionStorage.getItem(PROJECT_SCROLL_RESTORE_KEY) === "1";
    if (!shouldRestore) {
      return;
    }

    const savedY = Number(sessionStorage.getItem(PROJECT_SCROLL_Y_KEY) ?? "0");
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: Number.isFinite(savedY) ? savedY : 0, behavior: "auto" });
    });

    sessionStorage.removeItem(PROJECT_SCROLL_RESTORE_KEY);
    sessionStorage.removeItem(PROJECT_SCROLL_Y_KEY);
  }, [hasProject]);

  return null;
}
