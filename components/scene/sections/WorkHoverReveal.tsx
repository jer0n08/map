"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import * as THREE from "three";
import { markProjectModalOpenScroll } from "@/components/projects/project-scroll-state";
import type { Project } from "@/lib/projects";

type WorkHoverRevealProps = {
  items: Project[];
};

export default function WorkHoverReveal({ items }: WorkHoverRevealProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hoverDirections, setHoverDirections] = useState<Record<number, "top" | "bottom">>({});
  const activeIndexRef = useRef<number | null>(null);
  const targetMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera();
    camera.position.z = 1;

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 250),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }),
    );
    scene.add(plane);

    const material = plane.material as THREE.MeshBasicMaterial;
    const loader = new THREE.TextureLoader();
      const textures = items.map((item) => {
      const texture = loader.load(item.hoverImage);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    });

    const current = { x: 0, y: 0, opacity: 0 };

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      renderer.setSize(width, height, false);
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
    };

    resize();

    let raf = 0;
    const animate = () => {
      raf = window.requestAnimationFrame(animate);

      const planeHalfWidth = 180;
      const planeHalfHeight = 125;
      const minX = camera.left + planeHalfWidth;
      const maxX = camera.right - planeHalfWidth;

      const tx = THREE.MathUtils.clamp(targetMouse.current.x, minX, maxX);
      const ty = targetMouse.current.y;

      current.x += (tx - current.x) * 0.09;
      current.y += (ty - current.y) * 0.09;
      const hoveredIndex = activeIndexRef.current;
      if (hoveredIndex !== null && textures[hoveredIndex] && material.map !== textures[hoveredIndex]) {
        material.map = textures[hoveredIndex];
        material.needsUpdate = true;
      }

      current.opacity += ((hoveredIndex !== null ? 0.9 : 0) - current.opacity) * 0.09;

      plane.position.set(current.x, current.y, 0);
      material.opacity = current.opacity;

      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      window.cancelAnimationFrame(raf);
      textures.forEach((texture) => texture.dispose());
      plane.geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [items]);

  const setMouseFromEvent = (event: MouseEvent<HTMLElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    targetMouse.current.x = event.clientX - rect.left - rect.width / 2;
    targetMouse.current.y = -(event.clientY - rect.top - rect.height / 2);
  };

  const onEnter = (index: number, event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const from = event.clientY < rect.top + rect.height / 2 ? "top" : "bottom";
    setHoverDirections((prev) => ({ ...prev, [index]: from }));
    setMouseFromEvent(event);
    setActiveIndex(index);
  };

  return (
    <div ref={stageRef} className="relative overflow-x-hidden overflow-y-visible py-10 lg:py-30">
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      />

      <ul className="relative z-20 overflow-hidden">
        {items.map((item, index) => {
          const from = hoverDirections[index] ?? "bottom";
          const originClass = from === "top" ? "origin-top" : "origin-bottom";
          const itemNumber = String(index + 1).padStart(2, "0");

          return (
            <li
              key={item.title}
              className="group relative overflow-hidden border-b border-white/20 px-2 py-8 md:px-4 md:py-10"
              onMouseEnter={(event) => onEnter(index, event)}
              onMouseMove={setMouseFromEvent}
              onMouseLeave={() => {
                setActiveIndex(null);
              }}
            >
              <span
                className={`absolute inset-0 z-0 scale-y-0 bg-white transition-transform duration-300 ease-out group-hover:scale-y-100 ${originClass}`}
              />
              <Link
                href={`/?project=${item.slug}`}
                scroll={false}
                className="relative z-10 block"
                onClick={() => markProjectModalOpenScroll()}
              >
                <div className="flex items-center gap-4 md:gap-6 [font-family:var(--font-inter),sans-serif]">
                  <span className="text-[clamp(1.6rem,5vw,2.4rem)] font-light tracking-[0.08em] text-white/70 transition-colors duration-300 group-hover:text-black/70">
                    {itemNumber}
                  </span>
                  <h3 className="text-[clamp(1.6rem,5vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.03em] transition-colors duration-300 group-hover:text-black">
                    {item.title}
                  </h3>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
