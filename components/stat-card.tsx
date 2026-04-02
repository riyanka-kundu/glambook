import { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";

export function StatCard({
  icon,
  title,
  value,
  isLoading,
}: {
  icon: ReactNode;
  title: string;
  value: string | number;
  isLoading: boolean;
}) {
  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          {isLoading ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <p className="text-2xl font-bold">{value}</p>
          )}
        </div>
      </div>
    </div>
  );
}
