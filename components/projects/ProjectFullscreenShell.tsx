import { cn } from "@/lib/utils";

type ProjectFullscreenShellProps = {
  children: React.ReactNode;
  className?: string;
};

export default function ProjectFullscreenShell({ children, className }: ProjectFullscreenShellProps) {
  return <section className={cn("h-full w-full overflow-y-auto bg-black text-white", className)}>{children}</section>;
}
