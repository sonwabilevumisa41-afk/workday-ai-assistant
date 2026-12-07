import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, ShieldCheck } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { TOOLS } from "@/lib/tools";

export function AppSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const closeMobile = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-4">
        <Link to="/" onClick={closeMobile} className="flex items-center gap-3">
          <BrandMark />
          {!collapsed && (
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-sm font-bold text-foreground">AI Workplace</span>
              <span className="block truncate text-xs text-muted-foreground">Productivity Assistant</span>
            </span>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/"} tooltip="Dashboard" className="h-10 rounded-lg">
                  <Link to="/" onClick={closeMobile}>
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>AI tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {TOOLS.map((tool) => (
                <SidebarMenuItem key={tool.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === tool.to}
                    tooltip={tool.short}
                    className="h-10 rounded-lg"
                  >
                    <Link to={tool.to} onClick={closeMobile}>
                      <tool.icon />
                      <span>{tool.short}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {!collapsed && (
        <SidebarFooter className="p-3">
          <div className="rounded-xl bg-secondary p-3 text-xs leading-relaxed text-secondary-foreground">
            <p className="mb-1 flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="size-3.5" /> Use AI responsibly
            </p>
            Always review AI output before you send or act on it.
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
