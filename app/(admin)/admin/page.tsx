"use client";

import { endOfMonth, format, startOfMonth } from "date-fns";
import {
  Calendar,
  Calendar as CalendarIcon,
  CreditCard,
  Scissors,
  Users,
} from "lucide-react";
import { useState } from "react";
import { DateRange } from "react-day-picker";

import { RevenueMetricsCharts } from "@/components/revenue-metrics-charts";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { UserMetricsCharts } from "@/components/user-metrics-charts";
import { useAdminMetrics, useAdminStats } from "@/hooks/use-dashboard";
import { cn } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { data: stats, isLoading: loadingStats } = useAdminStats();
  const [date, setDate] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  const { data: metrics, isLoading: loadingMetrics } = useAdminMetrics({
    startDate: date?.from || new Date(),
    endDate: date?.to || new Date(),
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your salon operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[300px] justify-start text-left font-normal",
                  !date ? "text-muted-foreground" : "text-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>
                      {format(date.from, "LLL dd, y")} -{" "}
                      {format(date.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(date.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <CalendarComponent
                autoFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Scissors className="size-6" />}
          title="Total Services"
          value={loadingStats ? "-" : stats?.totalServices || 0}
          isLoading={loadingStats}
        />
        <StatCard
          icon={<Calendar className="size-6" />}
          title="Upcoming Appointments"
          value={loadingStats ? "-" : stats?.upcomingAppointments || 0}
          isLoading={loadingStats}
        />
        <StatCard
          icon={<CreditCard className="size-6" />}
          title="Total Revenue"
          value={
            loadingStats
              ? "-"
              : Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                }).format(stats?.totalRevenue || 0)
          }
          isLoading={loadingStats}
        />
        <StatCard
          icon={<Users className="size-6" />}
          title="Total Customers"
          value={loadingStats ? "-" : stats?.totalCustomers || 0}
          isLoading={loadingStats}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <RevenueMetricsCharts
          loadingMetrics={loadingMetrics}
          metrics={metrics}
        />
        <UserMetricsCharts loadingMetrics={loadingMetrics} metrics={metrics} />
      </div>
    </div>
  );
}
