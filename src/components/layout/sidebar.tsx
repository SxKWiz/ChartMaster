"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChartHorizontalBig,
  History,
  Home,
  Settings,
  Bot,
  LogOut,
  UserCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarContent,
} from "@/components/ui/sidebar";
import { Button } from "../ui/button";
import { useAuth } from "@/hooks/use-auth";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/analysis", label: "Analysis", icon: BarChartHorizontalBig },
  { href: "/history", label: "History", icon: History },
];

const secondaryLinks = [
    { href: "/profile", label: "Profile", icon: UserCircle },
    { href: "/settings", label: "Settings", icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  return (
    <div className="flex h-full flex-col">
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2">
          <Bot className="h-8 w-8 text-primary" />
          <span className="font-bold text-lg">ChartMaster</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {links.map((link) => (
            <SidebarMenuItem key={link.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === link.href}
                tooltip={{ children: link.label }}
              >
                <Link href={link.href}>
                  <link.icon />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="text-sm text-muted-foreground px-4 mb-2 group-data-[state=expanded]:block hidden">
            {user?.email}
        </div>
        <SidebarMenu>
           {secondaryLinks.map((link) => (
            <SidebarMenuItem key={link.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === link.href}
                tooltip={{ children: link.label }}
              >
                <Link href={link.href}>
                  <link.icon />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
            <SidebarMenuItem>
                <SidebarMenuButton onClick={signOut} tooltip={{children: 'Sign Out'}}>
                    <LogOut />
                    <span>Sign Out</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
        <div className="hidden text-center text-xs text-muted-foreground group-data-[state=expanded]:block pt-4">
          <p>CryptoAI ChartMaster</p>
          <p>&copy; 2024. All rights reserved.</p>
        </div>
      </SidebarFooter>
    </div>
  );
}
