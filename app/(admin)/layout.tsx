"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

import { useUser } from "@/hooks/use-auth";
import { getAuthToken } from "@/lib/api";
import { UserRoleEnum } from "@/lib/types";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { data: user, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!getAuthToken()) {
        router.push("/admin-login");
      } else if (user && user.role !== UserRoleEnum.ADMIN) {
        router.push("/dashboard");
      }
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user || user.role !== UserRoleEnum.ADMIN) {
    return null;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex-1">
        <header className="flex h-14 items-center justify-between border-b px-4">
          <SidebarTrigger />
          <ThemeToggle />
        </header>
        <div className="p-6">{children}</div>
      </main>
    </SidebarProvider>
  );
}
