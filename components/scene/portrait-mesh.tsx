"use client";

import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type PortraitMeshProps = {
  mobile: boolean;
  pointerTarget: THREE.Vector2;
  mode: "medium" | "strong" | "ultra";
};

type CompiledShader = Parameters<NonNullable<THREE.MeshStandardMaterial["onBeforeCompile"]>>[0];

export default function PortraitMesh({ mobile, pointerTarget, mode }: PortraitMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const shaderRef = useRef<CompiledShader | null>(null);

  const displacementScale = useMemo(() => {
    if (mode === "ultra") return mobile ? 0.15 : 0.22;
    if (mode === "strong") return mobile ? 0.12 : 0.16;
    return mobile ? 0.08 : 0.11;
  }, [mobile, mode]);

  const pointerAmount = useMemo(() => {
    if (mode === "ultra") return { x: 0.26, y: 0.36 };
    if (mode === "strong") return { x: 0.22, y: 0.3 };
    return { x: 0.14, y: 0.2 };
  }, [mode]);

  const maskSettings = useMemo(() => {
    if (mode === "ultra") {
      return { low: 0.07, high: 0.24, edgeFade: 0.025 };
    }
    if (mode === "strong") {
      return { low: 0.1, high: 0.3, edgeFade: 0.03 };
    }
    return { low: 0.18, high: 0.42, edgeFade: 0.05 };
  }, [mode]);

  const [albedo, depth, normal] = useTexture([
    "/images/jerome.png",
    "/images/depth.png",
    "/images/normal.png",
  ]);

  useEffect(() => {
    albedo.colorSpace = THREE.SRGBColorSpace;
    depth.colorSpace = THREE.NoColorSpace;
    normal.colorSpace = THREE.NoColorSpace;

    albedo.anisotropy = 8;
    depth.anisotropy = 4;
    normal.anisotropy = 4;

    albedo.needsUpdate = true;
    depth.needsUpdate = true;
    normal.needsUpdate = true;
  }, [albedo, depth, normal]);

  const portraitAspect = useMemo(() => {
    const image = albedo.image as { width?: number; height?: number } | undefined;
    if (!image?.width || !image?.height) return 1536 / 2752;
    return image.width / image.height;
  }, [albedo.image]);

  const planeHeight = mobile ? 2.5 : 2.9;
  const planeWidth = planeHeight * portraitAspect;
  const depthImage = depth.image as { width?: number; height?: number } | undefined;
  const depthTexel = useMemo(() => {
    const width = depthImage?.width ?? 1536;
    const height = depthImage?.height ?? 2752;
    return new THREE.Vector2(1 / width, 1 / height);
  }, [depthImage?.height, depthImage?.width]);

  useEffect(() => {
    const material = materialRef.current;
    if (!material) return;

    material.onBeforeCompile = (shader) => {
      shader.uniforms.uDepthTexel = { value: depthTexel };
      shader.uniforms.uMaskLow = { value: maskSettings.low };
      shader.uniforms.uMaskHigh = { value: maskSettings.high };
      shader.uniforms.uEdgeFade = { value: maskSettings.edgeFade };
      shader.uniforms.uDepthGain = { value: mode === "ultra" ? 1.75 : mode === "strong" ? 1.45 : 1.2 };
      shader.uniforms.uDepthGamma = { value: mode === "ultra" ? 0.62 : mode === "strong" ? 0.72 : 0.86 };
      shaderRef.current = shader;

      shader.vertexShader = `
uniform vec2 uDepthTexel;
uniform float uMaskLow;
uniform float uMaskHigh;
uniform float uEdgeFade;
uniform float uDepthGain;
uniform float uDepthGamma;
` + shader.vertexShader;

      shader.vertexShader = shader.vertexShader.replace(
        "#include <displacementmap_vertex>",
        `
#ifdef USE_DISPLACEMENTMAP
  vec2 uvL = uv + vec2(-uDepthTexel.x, 0.0);
  vec2 uvR = uv + vec2(uDepthTexel.x, 0.0);
  vec2 uvT = uv + vec2(0.0, uDepthTexel.y);
  vec2 uvB = uv + vec2(0.0, -uDepthTexel.y);

  float dC = texture2D(displacementMap, uv).x;
  float dL = texture2D(displacementMap, uvL).x;
  float dR = texture2D(displacementMap, uvR).x;
  float dT = texture2D(displacementMap, uvT).x;
  float dB = texture2D(displacementMap, uvB).x;
  float depthSoft = dC * 0.5 + (dL + dR + dT + dB) * 0.125;
  float depthMapped = pow(clamp(depthSoft, 0.0, 1.0), uDepthGamma) * uDepthGain;

  float subjectMask = smoothstep(uMaskLow, uMaskHigh, depthSoft);
  float edgeX = smoothstep(uEdgeFade, 0.22, uv.x) * (1.0 - smoothstep(0.78, 1.0 - uEdgeFade, uv.x));
  float edgeY = smoothstep(uEdgeFade, 0.22, uv.y) * (1.0 - smoothstep(0.78, 1.0 - uEdgeFade, uv.y));
  float edgeMask = clamp(edgeX * edgeY, 0.0, 1.0);

  float finalDisplacement = (clamp(depthMapped, 0.0, 1.0) * subjectMask * edgeMask) * displacementScale + displacementBias;
  transformed += normalize(objectNormal) * finalDisplacement;
#endif
`,
      );
    };

    material.needsUpdate = true;
  }, [depthTexel, maskSettings.edgeFade, maskSettings.high, maskSettings.low]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const targetX = pointerTarget.y * pointerAmount.x;
    const targetY = pointerTarget.x * pointerAmount.y;

    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetX, 5, delta);
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetY, 5, delta);

    if (shaderRef.current) {
      shaderRef.current.uniforms.uMaskLow.value = maskSettings.low;
      shaderRef.current.uniforms.uMaskHigh.value = maskSettings.high;
      shaderRef.current.uniforms.uEdgeFade.value = maskSettings.edgeFade;
      shaderRef.current.uniforms.uDepthGain.value = mode === "ultra" ? 1.75 : mode === "strong" ? 1.45 : 1.2;
      shaderRef.current.uniforms.uDepthGamma.value = mode === "ultra" ? 0.62 : mode === "strong" ? 0.72 : 0.86;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.08, 0]}>
      <mesh>
        <planeGeometry args={[planeWidth, planeHeight, mobile ? 180 : 260, mobile ? 180 : 260]} />
        <meshStandardMaterial
          ref={materialRef}
          map={albedo}
          displacementMap={depth}
          displacementScale={displacementScale}
          displacementBias={-displacementScale * 0.25}
          normalMap={normal}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          metalness={0}
          roughness={1}
          transparent
          alphaTest={0.05}
        />
      </mesh>
    </group>
  );
}
