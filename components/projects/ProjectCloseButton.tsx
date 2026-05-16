"use client";

import { useRouter } from "next/navigation";
import { XIcon } from "@/components/ui/x-icon";

export default function ProjectCloseButton() {
  const router = useRouter();

  const handleClose = () => {
    router.replace("/", { scroll: false });
  };

  return (
    <button
      type="button"
      onClick={handleClose}
      aria-label="Fermer"
      className="inline-flex h-10 w-10 items-center justify-center text-white/85 transition hover:text-white"
    >
      <XIcon size={28} />
    </button>
  );
}
