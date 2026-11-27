"use client";

import { OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Component, type ReactNode } from "react";

function Model({ url }: { url: string }) {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene} />;
}

class Boundary extends Component<{ fallback: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return <p className="notice">{this.props.fallback}</p>;
    return this.props.children;
  }
}

export function ModelStage({ url, label }: { url: string; label: string }) {
  return (
    <Boundary fallback={label}>
      <div className="stage model-stage">
        <Canvas camera={{ position: [0, 1, 3], fov: 45 }} dpr={[1, 1.5]}>
          <color attach="background" args={["#08101d"]} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[2, 3, 4]} intensity={2} />
          <Model url={url} />
          <OrbitControls enablePan={false} />
        </Canvas>
      </div>
    </Boundary>
  );
}
