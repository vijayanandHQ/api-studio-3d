"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TelemetryPhase } from "@/types/api";

interface SceneProps {
  phase: TelemetryPhase;
  accentHex: string;
  reducedMotion: boolean;
  compact?: boolean;
}

function getPhaseColor(phase: TelemetryPhase, accentHex: string): string {
  switch (phase) {
    case "sending":
      return "#38BDF8";
    case "success":
      return "#10B981";
    case "error":
      return "#F43F5E";
    default:
      return accentHex;
  }
}

function ParticleField({
  count,
  color,
  reducedMotion,
  speedMultiplier,
}: {
  count: number;
  color: string;
  reducedMotion: boolean;
  speedMultiplier: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution so renders stay pure
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const seed3 = Math.sin(i * 45.164) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      arr[i * 3] = (r1 - 0.5) * 14;
      arr[i * 3 + 1] = (r2 - 0.5) * 7;
      arr[i * 3 + 2] = (r3 - 0.5) * 8 - 1.5;
    }
    return arr;
  }, [count]);

  useFrame((state, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.045 * speedMultiplier;
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      state.pointer.y * 0.14,
      0.04
    );
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.048}
        color={color}
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function TelemetryRig({ phase, accentHex, reducedMotion }: SceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const outerSphereRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const torusOneRef = useRef<THREE.Mesh>(null);
  const torusTwoRef = useRef<THREE.Mesh>(null);
  const satelliteGroupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const activeColor = getPhaseColor(phase, accentHex);
  const speed = phase === "sending" ? 2.4 : hovered ? 1.55 : 1.0;

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (!reducedMotion) {
      // Subtle camera parallax responding to pointer movement
      state.camera.position.x = THREE.MathUtils.lerp(
        state.camera.position.x,
        state.pointer.x * 0.75,
        0.05
      );
      state.camera.position.y = THREE.MathUtils.lerp(
        state.camera.position.y,
        state.pointer.y * 0.4 + 0.15,
        0.05
      );
      state.camera.lookAt(0, 0, 0);

      if (outerSphereRef.current) {
        outerSphereRef.current.rotation.y += delta * 0.22 * speed;
        outerSphereRef.current.rotation.x += delta * 0.08 * speed;
      }

      if (innerCoreRef.current) {
        innerCoreRef.current.rotation.y -= delta * 0.55 * speed;
        innerCoreRef.current.rotation.z += delta * 0.32 * speed;
        const pulse =
          phase === "sending"
            ? 1 + Math.sin(t * 7) * 0.08
            : hovered
            ? 1.09
            : 1 + Math.sin(t * 1.8) * 0.03;
        innerCoreRef.current.scale.setScalar(
          THREE.MathUtils.lerp(innerCoreRef.current.scale.x, pulse, 0.12)
        );
      }

      if (torusOneRef.current) {
        torusOneRef.current.rotation.z += delta * 0.35 * speed;
        torusOneRef.current.rotation.x = 1.15 + Math.sin(t * 0.6) * 0.12;
      }

      if (torusTwoRef.current) {
        torusTwoRef.current.rotation.z -= delta * 0.28 * speed;
        torusTwoRef.current.rotation.y = 0.75 + Math.cos(t * 0.5) * 0.14;
      }

      if (satelliteGroupRef.current) {
        satelliteGroupRef.current.rotation.y += delta * 0.45 * speed;
        satelliteGroupRef.current.position.y = Math.sin(t * 1.5) * 0.12;
      }

      if (rootRef.current) {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          state.pointer.x * 0.35,
          0.05
        );
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[4, 3, 4]} intensity={2.2} color={activeColor} />
      <pointLight position={[-4, -2, 3]} intensity={1.6} color="#8B5CF6" />

      <ParticleField
        count={160}
        color={activeColor}
        reducedMotion={reducedMotion}
        speedMultiplier={speed}
      />

      <group
        ref={rootRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {/* Outer Animated Wireframe Sphere */}
        <mesh ref={outerSphereRef}>
          <icosahedronGeometry args={[1.65, 2]} />
          <meshBasicMaterial
            color={activeColor}
            wireframe
            transparent
            opacity={0.28}
          />
        </mesh>

        {/* Secondary Violet Wireframe Shell */}
        <mesh rotation={[0.4, 0.8, 0.2]}>
          <sphereGeometry args={[1.95, 18, 18]} />
          <meshBasicMaterial
            color="#8B5CF6"
            wireframe
            transparent
            opacity={0.12}
          />
        </mesh>

        {/* Inner Glowing Geometric Core */}
        <mesh ref={innerCoreRef}>
          <octahedronGeometry args={[0.78, 0]} />
          <meshStandardMaterial
            color={activeColor}
            emissive={activeColor}
            emissiveIntensity={phase === "sending" ? 1.5 : 0.75}
            metalness={0.65}
            roughness={0.2}
          />
        </mesh>

        {/* Orbital Wireframe Rings */}
        <mesh ref={torusOneRef} rotation={[1.15, 0.2, 0]}>
          <torusGeometry args={[2.35, 0.014, 12, 84]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.45} />
        </mesh>

        <mesh ref={torusTwoRef} rotation={[0.6, 0.85, 0.3]}>
          <torusGeometry args={[2.65, 0.012, 12, 84]} />
          <meshBasicMaterial color="#A78BFA" transparent opacity={0.35} />
        </mesh>

        {/* Floating Geometric Satellite Nodes */}
        <group ref={satelliteGroupRef}>
          <mesh position={[2.35, 0.35, 0.4]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color="#06B6D4"
              emissive="#06B6D4"
              emissiveIntensity={0.85}
            />
          </mesh>
          <mesh position={[-2.2, -0.45, 0.6]}>
            <icosahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color="#8B5CF6"
              emissive="#8B5CF6"
              emissiveIntensity={0.9}
            />
          </mesh>
          <mesh position={[0.4, 1.85, -0.8]}>
            <boxGeometry args={[0.18, 0.18, 0.18]} />
            <meshStandardMaterial
              color="#3B82F6"
              emissive="#3B82F6"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>

        {/* Animated Background Wireframe Grid Plane */}
        <mesh position={[0, -2.1, -2.5]} rotation={[-Math.PI / 2.6, 0, 0]}>
          <planeGeometry args={[18, 12, 24, 16]} />
          <meshBasicMaterial
            color="#3B82F6"
            wireframe
            transparent
            opacity={0.1}
          />
        </mesh>
      </group>
    </>
  );
}

export default function ApiTelemetryScene({
  phase,
  accentHex,
  reducedMotion,
}: SceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.15, 5.2], fov: 44 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      className="h-full w-full"
    >
      <TelemetryRig
        phase={phase}
        accentHex={accentHex}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
