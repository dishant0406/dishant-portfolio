"use client";

import { GlassSurface } from "@moerat/liquid-glass/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavigationItemActive, siteNavigationItems } from "@/components/shared/site-navigation";
import { navigationConfig } from "@/config/navigation";

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label={navigationConfig.label}
      className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-6 z-50 md:hidden"
    >
      <GlassSurface radius="capsule" className="glass flex gap-1 rounded-full p-1">
        {siteNavigationItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isNavigationItemActive(item, pathname) ? "page" : undefined}
            className="flex w-20 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-medium micro-transition active:scale-95 aria-[current]:bg-current/15 focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2"
          >
            <item.Icon className="size-7" />
            {item.label}
          </Link>
        ))}
      </GlassSurface>
    </nav>
  );
}
