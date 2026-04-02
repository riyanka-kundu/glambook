"use client";

import {
  Calendar,
  CalendarPlus,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Scissors,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { useLogout, useUser } from "@/hooks/use-auth";
import { useUnreadCount } from "@/hooks/use-chat";
import { disconnectSocket } from "@/lib/socket";
import { UserRoleEnum } from "@/lib/types";

const userMenuItems = [
  { title: "Dashboard", url: "/dashboard", icon: Home },
  { title: "Book Appointment", url: "/dashboard/book", icon: CalendarPlus },
  { title: "My Appointments", url: "/dashboard/appointments", icon: Calendar },
  { title: "Payments", url: "/dashboard/payments", icon: CreditCard },
  { title: "Chat", url: "/dashboard/chat", icon: MessageCircle },
];

const adminMenuItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Services", url: "/admin/services", icon: Scissors },
  { title: "Appointments", url: "/admin/appointments", icon: Calendar },
  { title: "Transactions", url: "/admin/transactions", icon: CreditCard },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Chat", url: "/admin/chat", icon: MessageCircle },
];

export function AppSidebar() {
  const { data: user } = useUser();
  const { mutate: logout } = useLogout();
  const pathname = usePathname();
  const unreadCount = useUnreadCount();

  const isAdmin = user?.role === UserRoleEnum.ADMIN;
  const menuItems = isAdmin ? adminMenuItems : userMenuItems;

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-bold text-primary">
            GlamBook
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link
                      href={item.url}
                      className="flex justify-between items-center"
                    >
                      <div className="flex items-center gap-2">
                        <item.icon />
                        <span>{item.title}</span>
                      </div>
                      {item.title === "Chat" && unreadCount > 0 && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex items-center gap-2 rounded-lg border p-3">
          <User className="size-5" />
          <div className="flex-1 truncate">
            <p className="text-sm font-medium truncate">
              {user?.name}
              <span className="ml-4">
                <Badge variant="outline">{user?.role}</Badge>
              </span>
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {user?.email}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          className="mt-2 w-full"
          onClick={() => {
            disconnectSocket();
            logout();
          }}
        >
          <LogOut className="mr-2 size-4" />
          Logout
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
