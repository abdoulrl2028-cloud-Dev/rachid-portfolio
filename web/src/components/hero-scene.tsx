"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, type Group } from "three";

function Stage() {
  const group = useRef<Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    const pointerX = state.pointer.x * 0.25;
    const pointerY = state.pointer.y * 0.15;
    group.current.rotation.y = state.clock.elapsedTime * 0.18 + pointerX;
    group.current.rotation.x = pointerY;
  });
  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshStandardMaterial color="#7cc4ff" wireframe />
      </mesh>
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[1.75, 0.012, 12, 80]} />
        <meshBasicMaterial color="#b39bff" />
      </mesh>
      <mesh rotation={[1.1, 0.8, 0.4]}>
        <torusGeometry args={[2.05, 0.008, 12, 80]} />
        <meshBasicMaterial color="#4f7cff" />
      </mesh>
    </group>
  );
}

function Particles() {
  const points = useRef<Group>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(360 * 3);
    for (let index = 0; index < 360; index += 1) {
      const radius = 1.6 + (index % 7) * 0.18;
      const angle = index * 0.37;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = ((index % 20) - 10) * 0.16;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }
    const next = new BufferGeometry();
    next.setAttribute("position", new BufferAttribute(positions, 3));
    return next;
  }, []);
  useFrame((state) => {
    if (points.current) points.current.rotation.y = state.clock.elapsedTime * 0.05;
  });
  return (
    <group ref={points}>
      <points geometry={geometry}>
        <pointsMaterial color="#d7e6ff" size={0.025} sizeAttenuation />
      </points>
    </group>
  );
}

export function HeroScene({ label }: { label: string }) {
  return (
    <Canvas
      aria-label={label}
      camera={{ position: [0, 0, 4.4], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: "low-power" }}
    >
      <color attach="background" args={["#08101d"]} />
      <ambientLight intensity={0.45} />
      <pointLight position={[3, 2, 3]} intensity={18} color="#79c0ff" />
      <pointLight position={[-3, -2, 2]} intensity={12} color="#a78bfa" />
      <Stage />
      <Particles />
    </Canvas>
  );
}
