import { useRef, useState, useCallback, useEffect, Suspense } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import styles from "./SolarFlareLoader.module.css";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = () => setReduced(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

function FlareArc({ colors, intensity, speed, prefersReducedMotion }) {
  const arcRef = useRef();
  const [, flareColor] = colors;

  useFrame((state) => {
    if (!arcRef.current) return;
    const t = state.clock.getElapsedTime();
    const baseSpeed = Number.isFinite(speed) ? speed : 1;
    const motionScale = prefersReducedMotion ? 0.35 : 1;
    arcRef.current.rotation.z = t * baseSpeed * 1.8 * motionScale;
  });

  const glowStrength = Number.isFinite(intensity) ? intensity : 1;
  const emissiveStrength = prefersReducedMotion ? 0.25 + glowStrength * 0.4 : 0.45 + glowStrength * 0.75;

  return (
    <mesh ref={arcRef} rotation={[Math.PI / 2.4, 0, Math.PI / 3]}>
      <torusGeometry args={[1.2, 0.16, 32, 120, Math.PI * 1.15]} />
      <meshStandardMaterial
        color={flareColor || "#fb923c"}
        emissive={flareColor || "#fb923c"}
        emissiveIntensity={emissiveStrength}
        roughness={0.25}
        metalness={0.65}
      />
    </mesh>
  );
}

function Core({ colors, intensity }) {
  const [baseColor] = colors;
  const emissiveStrength = 0.35 + (Number.isFinite(intensity) ? intensity : 1) * 0.55;

  return (
    <mesh>
      <sphereGeometry args={[0.6, 64, 64]} />
      <meshStandardMaterial
        color={baseColor || "#f97316"}
        emissive={baseColor || "#f97316"}
        emissiveIntensity={emissiveStrength}
        roughness={0.2}
        metalness={0.3}
      />
    </mesh>
  );
}

function Halo({ colors, intensity }) {
  const ringRef = useRef();
  const [, , haloColor] = colors;

  useFrame((state) => {
    if (!ringRef.current) return;
    ringRef.current.rotation.z = state.clock.getElapsedTime() * 0.35;
  });

  const alpha = 0.22 + (Number.isFinite(intensity) ? intensity : 1) * 0.25;

  return (
    <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[1.1, 1.7, 140]} />
      <meshBasicMaterial color={haloColor || "#fed7aa"} transparent opacity={alpha} side={THREE.DoubleSide} />
    </mesh>
  );
}

function SolarFlareScene({ colors, intensity, speed, prefersReducedMotion }) {
  const safeColors = [colors[0] || "#f97316", colors[1] || colors[0] || "#fb923c", colors[2] || colors[1] || "#fed7aa"];

  return (
    <Canvas
      className={styles.canvas}
      camera={{ position: [0, 0, 4.1], fov: 40 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 2, 4]} intensity={0.9} color="#fed7aa" />
      <pointLight position={[-2, -1.2, 3]} intensity={0.7} color="#fb923c" />
      <group>
        <Halo colors={safeColors} intensity={intensity} />
        <Core colors={safeColors} intensity={intensity} />
        <FlareArc colors={safeColors} intensity={intensity} speed={speed} prefersReducedMotion={prefersReducedMotion} />
      </group>
    </Canvas>
  );
}

export default function SolarFlareLoader({
  label = "Loading PraiseEkhator",
  colors = ["#f97316", "#fb923c", "#fed7aa"],
  intensity = 1,
  speed = 1,
  minHeight = 160,
  className,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const rootStyle = { "--sfl-min-height": typeof minHeight === "number" ? `${minHeight}px` : minHeight };
  const ariaLabel = label || "Loading";

  if (prefersReducedMotion) {
    return (
      <div className={className || styles.root} style={rootStyle} role="status" aria-label={ariaLabel}>
        <div className={styles.inner}>
          <div className={styles.fallbackSpinner} aria-hidden="true"><div className={styles.fallbackCore} /></div>
          {label && <p className={`${styles.label} ${styles.pulseText}`}>{label}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={className || styles.root} style={rootStyle} role="status" aria-label={ariaLabel}>
      <div className={styles.inner}>
        <div className={styles.canvasWrap}>
          <Suspense fallback={<div className={styles.fallbackSpinner}><div className={styles.fallbackCore} /></div>}>
            <SolarFlareScene colors={colors} intensity={intensity} speed={speed} prefersReducedMotion={prefersReducedMotion} />
          </Suspense>
        </div>
        {label && <p className={`${styles.label} ${styles.pulseText}`}>{label}</p>}
      </div>
    </div>
  );
}
