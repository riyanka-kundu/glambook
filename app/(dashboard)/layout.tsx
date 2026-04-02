"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

import { Spinner } from "@/components/ui/spinner";
import { useUser } from "@/hooks/use-auth";
import { getAuthToken } from "@/lib/api";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { data: user, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !getAuthToken()) {
      router.push("/login");
    }
  }, [isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (!user) {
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
