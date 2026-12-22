"use client";

import { GlassSurface } from "@moerat/liquid-glass/react";
import { Kbd } from "@/components/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion } from "motion/react";
import { revealOnMount } from "@/lib/motion";
import dynamic from "next/dynamic";
import { siteConfig } from "@/config/site";
import { trackEvent } from "@/lib/analytics";
import { Moon, Search, SiteMap, Star, Sun } from "@/components/shared/site-icons";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { navigationConfig } from "@/config/navigation";
import type { Project } from "@/config/types";
import { FaGithub } from "react-icons/fa6";

const SiteCommandPalette = dynamic(
  () =>
    import("@/components/shared/site-command-palette").then(
      (mod) => mod.SiteCommandPalette,
    ),
  { ssr: false },
);

// Makes the header glass a bit solid, so page text behind it does not fight the icons.
export const headerGlassTint = "color-mix(in oklab, var(--background) 40%, transparent)";

const iconButton =
  "relative flex size-11 cursor-pointer items-center justify-center rounded-full micro-transition hover:bg-current/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2";

function GitHubStarIcon() {
  return (
    <span aria-hidden="true" className="relative block size-[16.2px] shrink-0 perspective-near">
      <span className="relative block size-full transform-3d motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:pointer-fine:group-hover:rotate-x-12 motion-safe:pointer-fine:group-hover:rotate-y-180 motion-safe:group-focus-visible:rotate-x-12 motion-safe:group-focus-visible:rotate-y-180">
        <span className="absolute inset-0 backface-hidden">
          <FaGithub className="block size-full" focusable="false" />
        </span>
        <span className="absolute inset-0 rotate-y-180 backface-hidden">
          <Star className="size-full" focusable="false" />
        </span>
      </span>
    </span>
  );
}

function GitHubNavLink() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={siteConfig.banner.openSourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={navigationConfig.githubLabel}
          onClick={() => {
            trackEvent("github_repo_clicked", {
              repo_url: siteConfig.banner.openSourceUrl,
            });
          }}
          className={`group ${iconButton}`}
        >
          <GitHubStarIcon />
        </Link>
      </TooltipTrigger>
      <TooltipContent><p>{siteConfig.banner.openSourceTooltip}</p></TooltipContent>
    </Tooltip>
  );
}

export function HeaderActions({ projects }: { projects: Project[] }) {
  const { setTheme, resolvedTheme } = useTheme();
  const themeAudioRef = useRef<HTMLAudioElement>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);

  const playThemeAudio = () => {
    if (themeAudioRef.current) {
      themeAudioRef.current.currentTime = 0;
      themeAudioRef.current.play().catch(() => {});
    }
  };

  const toggleTheme = useCallback((method: "button" | "shortcut_key" = "button") => {
    playThemeAudio();
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    trackEvent("theme_toggled", {
      theme: nextTheme,
      method,
    });
    setTheme(nextTheme);
  }, [resolvedTheme, setTheme]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement).isContentEditable
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteMounted(true);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (
        e.key.toLowerCase() === siteConfig.banner.themeShortcut.toLowerCase()
      ) {
        e.preventDefault();
        toggleTheme("shortcut_key");
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [toggleTheme]);

  useEffect(() => {
    const themeAudio = themeAudioRef.current;
    return () => {
      themeAudio?.pause();
    };
  }, []);

  return (
    <>
      <motion.div
        {...revealOnMount({ y: -10 })}
        className="pointer-events-auto shrink-0"
      >
        <GlassSurface radius="capsule" tint={headerGlassTint} className="glass flex items-center rounded-full">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={navigationConfig.search}
              onClick={() => {
                setPaletteMounted(true);
                setPaletteOpen(true);
              }}
              className={iconButton}
            >
              <Search className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="flex items-center gap-1">{navigationConfig.search} <Kbd>Ctrl / ⌘</Kbd> <Kbd>K</Kbd></p>
          </TooltipContent>
        </Tooltip>
        <GitHubNavLink />
        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={navigationConfig.sitemapHref}
              type="application/xml"
              aria-label={navigationConfig.sitemap}
              className={iconButton}
            >
              <SiteMap className="size-4" />
            </a>
          </TooltipTrigger>
          <TooltipContent>
            <p>{navigationConfig.sitemap}</p>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={siteConfig.banner.themeToggleLabel}
              className={iconButton}
              onClick={() => toggleTheme("button")}
            >
                <Sun className="size-4 rotate-0 scale-100 transition-transform duration-300 dark:-rotate-90 dark:scale-0 motion-reduce:transition-none" />
                <Moon className="absolute size-4 rotate-90 scale-0 transition-transform duration-300 dark:rotate-0 dark:scale-100 motion-reduce:transition-none" />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{siteConfig.banner.themeTooltip} <Kbd>{siteConfig.banner.themeShortcut}</Kbd></p>
          </TooltipContent>
        </Tooltip>
        </GlassSurface>
      </motion.div>

      <audio
        ref={themeAudioRef}
        src={siteConfig.banner.switchAudioSrc}
        preload="none"
      />

      {paletteMounted && (
        <SiteCommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          projects={projects}
        />
      )}
    </>
  );
}
