"use client";

import { GlassScene } from "@moerat/liquid-glass/react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

// One glass scene for the whole site. It captures the body, so popups that are
// rendered outside this wrapper can still refract the page behind them.
export function GlassRoot({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();
  const body = useSyncExternalStore(noSubscribe, () => document.body, () => undefined);

  return (
    <GlassScene appearance={resolvedTheme === "light" ? "light" : "dark"} captureRoot={body}>
      {children}
    </GlassScene>
  );
}
