"use client";

import { GlassSurface } from "@moerat/liquid-glass/react";
import { HeaderActions, headerGlassTint } from "@/components/shared/header-actions";
import { Logo } from "@/components/shared/logo";
import { AltArrowRight } from "@/components/shared/site-icons";
import { siteNavigationItems, isNavigationItemActive } from "@/components/shared/site-navigation";
import { navigationConfig } from "@/config/navigation";
import type { Project } from "@/config/types";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { revealOnMount } from "@/lib/motion";
import styles from "./site-header.module.css";

export function SiteHeader({ projects }: { projects: Project[] }) {
  const pathname = usePathname();

  return (
    <header className="pointer-events-none sticky top-6 z-40 mx-auto -mb-11 flex h-11 w-full max-w-[var(--frame-max-w)] items-center justify-between gap-4 px-6 sm:top-6">
      <motion.nav
        {...revealOnMount({ y: -10 })}
        aria-label={navigationConfig.label}
        className="pointer-events-auto flex items-center gap-2"
      >
        <Link
          href="/"
          aria-label="Home"
          aria-current={pathname === "/" ? "page" : undefined}
          className={cn(
            "flex h-11 w-16 shrink-0 items-center justify-center rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            styles.homeLink,
          )}
        >
          <span aria-hidden="true" className={styles.logoStage}>
            <Logo size={84} />
          </span>
        </Link>

        <div className="hidden items-center gap-1.5 md:flex">
          <AltArrowRight className="mx-0.5 size-4 shrink-0 text-muted-foreground/60" />
          {siteNavigationItems.filter((item) => item.id !== "home").map((item) => {
            const active = isNavigationItemActive(item, pathname);
            return (
              <GlassSurface
                as={Link}
                key={item.id}
                href={item.href}
                radius="capsule"
                tint={headerGlassTint}
                aria-current={active ? "location" : undefined}
                className="glass group flex h-11 items-center rounded-full px-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="flex h-9 items-center gap-2 rounded-full px-3 micro-transition group-hover:bg-current/10 group-active:scale-95 group-aria-[current]:bg-current/15">
                  {item.label}
                  <item.Icon className="size-6" />
                </span>
              </GlassSurface>
            );
          })}
        </div>
      </motion.nav>
      <HeaderActions projects={projects} />
    </header>
  );
}
