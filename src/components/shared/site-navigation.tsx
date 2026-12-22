import { getNavigationIcon } from "@/components/showcase/component-icons";
import { navigationItems } from "@/config/navigation";
import type { SiteNavigationItem } from "@/config/types";

export function isNavigationItemActive(item: SiteNavigationItem, pathname: string) {
  const path = item.href;
  return pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
}

export const siteNavigationItems = navigationItems.map((item) => ({
  ...item,
  Icon: getNavigationIcon(item.icon),
}));
