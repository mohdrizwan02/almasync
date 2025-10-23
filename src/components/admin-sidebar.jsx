"use client";
import {
  CircleUser,
  FileText,
  GraduationCap,
  LayoutDashboard,
  School,
  UserCheck,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import {
  BadgeCheck,
  ChevronsUpDown,
  LogOut,
  ChevronRight,
  BriefcaseBusiness,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "./ui/collapsible";
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export function AdminSidebar() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const sidebarMenu = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin",
    },
    {
      title: "Alumni",
      icon: GraduationCap,
      items: [
        { title: "Directory", href: "/admin/alumni-directory" },
        { title: "Analytics", href: "/admin/alumni-analytics" },
      ],
    },
    {
      title: "Students",
      icon: School,
      items: [
        { title: "Directory", href: "/admin/student-directory" },
        { title: "Analytics", href: "/admin/student-analytics" },
      ],
    },
    {
      title: "Jobs",
      icon: BriefcaseBusiness,
      items: [
        { title: "Listings", href: "/admin/jobs" },
        { title: "Statistics", href: "/admin/job-analytics" },
      ],
    },
    {
      title: "Internships",
      icon: FileText,
      items: [
        { title: "Listings", href: "/admin/internships" },
        { title: "Statistics", href: "/admin/internship-analytics" },
      ],
    },
    {
      title: "Mentorship",
      icon: GraduationCap,
      items: [
        { title: "Mentors", href: "/admin/mentors" },
        { title: "Analytics", href: "/admin/mentor-analytics" },
      ],
    },
  ];

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      const response = await axios.post(
        "/api/auth/logout",
        {},
        { withCredentials: true }
      );

      console.log(response);
      if (response.data.success) {
        console.log("Logged out successfully");
        toast.success("Logged out successfully", {
          description: "You have been securely logged out",
          duration: 3000,
        });
        router.push("/login-admin");
      }
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed", {
        description: error.response?.data?.message || error.message,
        duration: 5000,
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const pathname = usePathname();

  const { isMobile } = useSidebar();
  return (
    <Sidebar collapsible="icon">
      {/* ===== Header ===== */}
      <SidebarHeader>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground cursor-pointer"
        >
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <img src="/bvrit-admin.png" className="size-8" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Vishnu Learning</span>
            <span className="truncate text-xs">BVRIT</span>
          </div>
        </SidebarMenuButton>
      </SidebarHeader>

      {/* ===== Content ===== */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {sidebarMenu.map((menu, index) =>
              menu.items ? (
                // ✅ Collapsible Section
                <Collapsible
                  asChild
                  defaultOpen={menu.title === "Alumni"} // Open Alumni by default
                  className="group/collapsible"
                  key={index}
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip={menu.title}>
                        <menu.icon />
                        <span>{menu.title}</span>
                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {menu.items.map((sub, subIndex) => (
                          <SidebarMenuSubItem key={subIndex}>
                            <SidebarMenuSubButton
                              asChild
                              isActive={pathname === sub.href}
                            >
                              <Link href={sub.href}>{sub.title}</Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ) : (
                // ✅ Single Link Item
                <SidebarMenuItem key={index}>
                  <SidebarMenuButton
                    tooltip={menu.title}
                    isActive={pathname === menu.href}
                  >
                    <menu.icon />
                    <Link href={menu.href}>{menu.title}</Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* ===== Footer ===== */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground focus-visible:ring-0 focus-visible:ring-transparent cursor-pointer"
                >
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-white text-sidebar-primary-foreground">
                    <CircleUser className="size-8 text-black" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Admin name</span>
                    <span className="truncate text-xs">admin email</span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-white text-sidebar-primary-foreground">
                      <CircleUser className="size-8 text-black" />
                    </div>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">Admin name</span>
                      <span className="truncate text-xs">Admin email</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <BadgeCheck />
                    Account
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="flex items-center overflow-hidden cursor-pointer"
                  disabled={isLoggingOut}
                  onSelect={(e) => e.preventDefault()} // <-- stops menu from closing
                  onClick={handleLogout}
                >
                  <LogOut />
                  <span className="text-red-500 ml-2">
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
