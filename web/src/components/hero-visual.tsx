"use client";

import dynamic from "next/dynamic";
import { Component, useSyncExternalStore, type ReactNode } from "react";

const HeroScene = dynamic(() => import("./hero-scene").then((module) => module.HeroScene), {
  ssr: false,
});

function StaticVisual({ label }: { label: string }) {
  return (
    <div className="static-visual" role="img" aria-label={label}>
      <span />
      <span />
      <span />
    </div>
  );
}

class SceneBoundary extends Component<{ label: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <StaticVisual label={this.props.label} />;
    return this.props.children;
  }
}

function visualMode(): "webgl" | "static" {
  const saved = window.localStorage.getItem("visual");
  if (saved === "static" || saved === "webgl") return saved;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (motion || connection?.saveData || cores <= 2) return "static";
  return "webgl";
}

function subscribeVisual(callback: () => void) {
  window.addEventListener("visual-change", callback);
  return () => window.removeEventListener("visual-change", callback);
}

export function HeroVisual({
  sceneLabel,
  fallbackLabel,
  staticLabel,
  webglLabel,
}: {
  sceneLabel: string;
  fallbackLabel: string;
  staticLabel: string;
  webglLabel: string;
}) {
  const mode = useSyncExternalStore(subscribeVisual, visualMode, () => "static" as const);

  function choose(next: "webgl" | "static") {
    window.localStorage.setItem("visual", next);
    window.dispatchEvent(new Event("visual-change"));
  }

  return (
    <div className="stage">
      <SceneBoundary label={fallbackLabel}>
        {mode === "webgl" ? <HeroScene label={sceneLabel} /> : <StaticVisual label={fallbackLabel} />}
      </SceneBoundary>
      <div className="stage-toggle">
        <button type="button" onClick={() => choose("static")} aria-pressed={mode === "static"}>
          {staticLabel}
        </button>
        <button type="button" onClick={() => choose("webgl")} aria-pressed={mode === "webgl"}>
          {webglLabel}
        </button>
      </div>
    </div>
  );
}
