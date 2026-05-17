"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type SceneMode = "medium" | "strong" | "ultra";

const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
uniform sampler2D uTexture;
uniform sampler2D uDepth;
uniform sampler2D uNormal;
uniform vec2 uMouse;
uniform vec2 uMouseSmooth;
uniform float uIntensity;
uniform vec2 uPlaneRes;
uniform vec2 uImageRes;
uniform vec2 uFocus;
uniform float uImageScale;
uniform float uMaxShift;
uniform float uUseLighting;
uniform float uLightIntensity;
uniform float uInvertNormalY;
uniform float uEdgeFadeStart;
uniform float uEdgeFadeEnd;

varying vec2 vUv;

vec3 containUv(vec2 uv, vec2 planeRes, vec2 imageRes, vec2 focus, float imageScale) {
  float planeRatio = planeRes.x / max(planeRes.y, 0.0001);
  float imageRatio = imageRes.x / max(imageRes.y, 0.0001);
  vec2 displaySize = vec2(1.0);

  if (planeRatio > imageRatio) {
    displaySize.x = imageRatio / planeRatio;
  } else {
    displaySize.y = planeRatio / imageRatio;
  }

  displaySize *= imageScale;

  vec2 minRect = focus - displaySize * 0.5;
  vec2 maxRect = focus + displaySize * 0.5;
  float inRect = step(minRect.x, uv.x) * step(minRect.y, uv.y) * step(uv.x, maxRect.x) * step(uv.y, maxRect.y);
  vec2 localUv = (uv - minRect) / max(displaySize, vec2(0.0001));
  return vec3(localUv, inRect);
}

void main() {
  vec3 uvData = containUv(vUv, uPlaneRes, uImageRes, uFocus, uImageScale);
  vec2 baseUv = uvData.xy;
  float visible = uvData.z;

  if (visible < 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float depth = texture2D(uDepth, baseUv).r;
  depth = smoothstep(0.06, 0.95, depth);

  vec2 mouseDir = uMouseSmooth * 0.55 + uMouse * 0.45;
  float edge = min(min(baseUv.x, 1.0 - baseUv.x), min(baseUv.y, 1.0 - baseUv.y));
  float edgeFade = smoothstep(0.18, 0.44, edge);
  edgeFade = pow(edgeFade, 2.0);

  vec2 offset = (-mouseDir * (depth - 0.5)) * uIntensity * edgeFade;
  offset = clamp(offset, vec2(-uMaxShift), vec2(uMaxShift));

  vec2 uv = clamp(baseUv + offset, vec2(0.001), vec2(0.999));
  vec3 color = texture2D(uTexture, uv).rgb;
  vec3 normalTex = texture2D(uNormal, uv).rgb * 2.0 - 1.0;
  normalTex.y *= mix(1.0, -1.0, uInvertNormalY);

  vec3 pseudoNormal = normalize(vec3(mouseDir * 0.28, 0.95 + (depth - 0.5) * 0.55));
  vec3 blendedNormal = normalize(mix(pseudoNormal, normalTex, 0.4));
  vec3 lightDir = normalize(vec3(mouseDir * 0.65, 0.86));
  float diffuseLight = clamp(dot(blendedNormal, lightDir), 0.0, 1.0);
  float spec = pow(diffuseLight, 10.0) * 0.12;
  float relight = mix(1.0, 0.78 + diffuseLight * uLightIntensity + spec, uUseLighting);

  float edgeDistance = min(min(baseUv.x, 1.0 - baseUv.x), min(baseUv.y, 1.0 - baseUv.y));
  float edgeAlpha = smoothstep(uEdgeFadeStart, uEdgeFadeEnd, edgeDistance);

  gl_FragColor = vec4(color * relight, edgeAlpha);
}
`;

type UniformStore = {
  uMouse: { value: THREE.Vector2 };
  uMouseSmooth: { value: THREE.Vector2 };
  uIntensity: { value: number };
  uImageScale: { value: number };
  uMaxShift: { value: number };
  uUseLighting: { value: number };
  uLightIntensity: { value: number };
  uInvertNormalY: { value: number };
  uEdgeFadeStart: { value: number };
  uEdgeFadeEnd: { value: number };
};

function modeValues(mode: SceneMode, mobile: boolean) {
  if (mode === "ultra") {
    return { intensity: mobile ? 0.024 : 0.031, maxShift: mobile ? 0.016 : 0.021, imageScale: 1.3, light: 0.7 };
  }
  if (mode === "strong") {
    return { intensity: mobile ? 0.024 : 0.031, maxShift: mobile ? 0.017 : 0.022, imageScale: 1.3, light: 0.58 };
  }
  return { intensity: mobile ? 0.012 : 0.015, maxShift: mobile ? 0.008 : 0.011, imageScale: 1.3, light: 0.45 };
}

export default function HeroDepthMvp2({ mode }: { mode: SceneMode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const uniformsRef = useRef<UniformStore | null>(null);
  const orientationEnabledRef = useRef(false);
  const effectEnabledRef = useRef(true);
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [mobile, setMobile] = useState(false);
  const [orientationSupported, setOrientationSupported] = useState(false);
  const [effectEnabled, setEffectEnabled] = useState(true);
  const [gyroStatus, setGyroStatus] = useState<"idle" | "active" | "blocked" | "unsupported">("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(max-width: 768px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl") || probe.getContext("experimental-webgl");
    if (!gl) {
      setWebglReady(false);
      return;
    }
    setWebglReady(true);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.4 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    const colorTexture = loader.load("/images/jerome.png");
    const depthTexture = loader.load("/images/depth.png");
    const normalTexture = loader.load("/images/normal.png");

    colorTexture.colorSpace = THREE.SRGBColorSpace;
    colorTexture.minFilter = THREE.LinearFilter;
    colorTexture.magFilter = THREE.LinearFilter;
    depthTexture.minFilter = THREE.LinearFilter;
    depthTexture.magFilter = THREE.LinearFilter;
    normalTexture.minFilter = THREE.LinearFilter;
    normalTexture.magFilter = THREE.LinearFilter;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const modeConfig = modeValues(mode, mobile);

    const uniforms = {
      uTexture: { value: colorTexture },
      uDepth: { value: depthTexture },
      uNormal: { value: normalTexture },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseSmooth: { value: new THREE.Vector2(0, 0) },
      uIntensity: { value: modeConfig.intensity },
      uPlaneRes: { value: new THREE.Vector2(width, height) },
      uImageRes: { value: new THREE.Vector2(1536, 2752) },
      uFocus: { value: new THREE.Vector2(0.5, 0.535) },
      uImageScale: { value: modeConfig.imageScale },
      uMaxShift: { value: modeConfig.maxShift },
      uUseLighting: { value: 1.0 },
      uLightIntensity: { value: modeConfig.light },
      uInvertNormalY: { value: 0.0 },
      uEdgeFadeStart: { value: 0.03 },
      uEdgeFadeEnd: { value: 0.11 },
    };

    uniformsRef.current = uniforms;

    colorTexture.onUpdate = () => {
      const image = colorTexture.image as { width?: number; height?: number } | undefined;
      if (image?.width && image.height) {
        uniforms.uImageRes.value.set(image.width, image.height);
      }
    };

    const geometry = new THREE.PlaneGeometry(2, 2, 1, 1);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(geometry, material);
    scene.add(plane);

    const targetMouse = new THREE.Vector2(0, 0);
    const zeroMouse = new THREE.Vector2(0, 0);
    const currentMouse = uniforms.uMouse.value;
    const smoothMouse = uniforms.uMouseSmooth.value;

    const onPointerMove = (event: PointerEvent) => {
      if (!effectEnabledRef.current) return;
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      targetMouse.set((x - 0.5) * 2, -(y - 0.5) * 2);
    };

    const onPointerLeave = () => {
      targetMouse.set(0, 0);
    };

    const onDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (!orientationEnabledRef.current) return;
      if (event.beta == null || event.gamma == null) return;

      const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
      const mappedX = clamp(event.gamma / 32, -1, 1);
      const mappedY = clamp(event.beta / 42, -1, 1);
      targetMouse.set(mappedX * 0.65, -mappedY * 0.65);
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("deviceorientation", onDeviceOrientation);

    const resizeObserver = new ResizeObserver(() => {
      const nextW = Math.max(container.clientWidth, 1);
      const nextH = Math.max(container.clientHeight, 1);
      renderer.setSize(nextW, nextH);
      uniforms.uPlaneRes.value.set(nextW, nextH);
    });
    resizeObserver.observe(container);

    let raf = 0;
    const animate = () => {
      if (!effectEnabledRef.current) {
        targetMouse.lerp(zeroMouse, 0.12);
      }
      currentMouse.lerp(targetMouse, 0.14);
      smoothMouse.lerp(currentMouse, 0.1);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("deviceorientation", onDeviceOrientation);
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      colorTexture.dispose();
      depthTexture.dispose();
      normalTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      uniformsRef.current = null;
    };
  }, [mobile]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setOrientationSupported("DeviceOrientationEvent" in window);
    const saved = window.localStorage.getItem("hero-3d-enabled");
    if (saved === "0") {
      effectEnabledRef.current = false;
      setEffectEnabled(false);
    }
  }, []);

  const enableGyroIfPossible = async () => {
    if (typeof window === "undefined") return;
    if (!("DeviceOrientationEvent" in window)) {
      orientationEnabledRef.current = false;
      setGyroStatus("unsupported");
      return;
    }

    try {
      type IOSOrientationEvent = typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };

      const orientationEvent = DeviceOrientationEvent as IOSOrientationEvent;
      if (typeof orientationEvent.requestPermission === "function") {
        const permission = await orientationEvent.requestPermission();
        if (permission !== "granted") {
          orientationEnabledRef.current = false;
          setGyroStatus("blocked");
          return;
        }
      }

      orientationEnabledRef.current = true;
      setGyroStatus("active");
    } catch {
      orientationEnabledRef.current = false;
      setGyroStatus("blocked");
    }
  };

  const handleToggleEffect = async () => {
    const next = !effectEnabled;
    setEffectEnabled(next);
    effectEnabledRef.current = next;

    if (typeof window !== "undefined") {
      window.localStorage.setItem("hero-3d-enabled", next ? "1" : "0");
    }

    if (!next) {
      orientationEnabledRef.current = false;
      setGyroStatus("idle");
      return;
    }

    if (mobile) {
      await enableGyroIfPossible();
    }
  };

  useEffect(() => {
    effectEnabledRef.current = effectEnabled;
  }, [effectEnabled]);

  useEffect(() => {
    if (!effectEnabled) {
      orientationEnabledRef.current = false;
      setGyroStatus("idle");
      return;
    }

    if (!mobile) {
      orientationEnabledRef.current = false;
      setGyroStatus("idle");
      return;
    }

    void enableGyroIfPossible();
  }, [mobile, effectEnabled]);

  useEffect(() => {
    const uniforms = uniformsRef.current;
    if (!uniforms) return;
    const config = modeValues(mode, mobile);
    uniforms.uIntensity.value = config.intensity;
    uniforms.uImageScale.value = config.imageScale;
    uniforms.uMaxShift.value = config.maxShift;
    uniforms.uLightIntensity.value = config.light;
  }, [mode, mobile]);

  const motionToggle = (
    <div className="pointer-events-none absolute inset-x-0 top-[70%] z-[60] flex justify-center px-4 md:top-[70%]">
      <div className="pointer-events-auto px-3 py-2">
        <button
          type="button"
          role="switch"
          aria-checked={effectEnabled}
          aria-label="Activer ou desactiver l'effet 3D"
          onClick={() => void handleToggleEffect()}
          className={`relative h-[31px] w-[51px] rounded-[16px] transition-colors duration-200 ease-out ${effectEnabled ? "bg-[#34C759]" : "bg-[#e9e9eb]"}`}
        >
          <span
            className={`absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0px_3px_8px_rgba(0,0,0,0.15),0px_3px_1px_rgba(0,0,0,0.06)] transition-transform duration-200 ease-out ${effectEnabled ? "translate-x-[20px]" : "translate-x-0"}`}
          />
        </button>
      </div>
    </div>
  );

  if (webglReady === false) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-black">
        <Image
          src="/images/jerome.png"
          alt="Portrait"
          fill
          priority
          className="translate-y-[8vh] object-contain object-center"
          style={{
            WebkitMaskImage: "radial-gradient(ellipse at center, black 76%, transparent 100%)",
            maskImage: "radial-gradient(ellipse at center, black 76%, transparent 100%)",
          }}
        />
        {motionToggle}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <div className="h-full w-full translate-y-[8vh]">
        <div ref={containerRef} className="h-full w-full" />
      </div>
      {motionToggle}
    </div>
  );
}
