"use client";

import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  Clock,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useUserAppointments } from "@/hooks/use-appointments";
import { useUser } from "@/hooks/use-auth";
import { useUnreadCount } from "@/hooks/use-chat";
import { AppointmentStatusEnum, IAppointment } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function DashboardPage() {
  const { data: user } = useUser();
  const { data: appointmentsData, isLoading: appointmentsLoading } =
    useUserAppointments();
  const unreadCount = useUnreadCount();

  const upcomingAppointments: IAppointment[] =
    appointmentsData?.pages
      ?.flatMap((page) => page.items)
      .filter(
        (apt) =>
          apt.status === AppointmentStatusEnum.PENDING ||
          apt.status === AppointmentStatusEnum.CONFIRMED,
      )
      .slice(0, 3) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.name || "there"}!
        </h1>
        <p className="mt-2 text-muted-foreground">
          Here&apos;s what&apos;s happening with your appointments
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg" className="gap-2">
          <Link href="/dashboard/book">
            <CalendarPlus className="size-5" />
            Book Appointment
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="gap-2">
          <Link href="/dashboard/appointments">
            <Calendar className="size-5" />
            View Appointments
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="gap-2 relative">
          <Link href="/dashboard/chat">
            <MessageCircle className="size-5" />
            Chat with Support
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] text-destructive-foreground">
                {unreadCount}
              </span>
            )}
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="size-5" />
                Upcoming Appointments
              </CardTitle>
              <CardDescription>Your next scheduled visits</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1">
              <Link href="/dashboard/appointments">
                View all
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {appointmentsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-20 animate-pulse rounded-lg bg-muted"
                  />
                ))}
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Calendar className="size-12 text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground mb-4">
                  No upcoming appointments
                </p>
                <Button asChild size="sm">
                  <Link href="/dashboard/book">
                    Book your first appointment
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-start justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">
                        {apt.services.map((s) => s.name).join(", ")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(apt.date)} at {apt.slotTime}
                      </p>
                    </div>
                    <Badge
                      variant={
                        apt.status === AppointmentStatusEnum.CONFIRMED
                          ? "default"
                          : "secondary"
                      }
                    >
                      {apt.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="size-5" />
              Support Chat
            </CardTitle>
            <CardDescription>Get help from our support team</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="relative mb-4">
                <MessageCircle className="size-12 text-muted-foreground/50" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-destructive text-xs text-destructive-foreground">
                    {unreadCount}
                  </span>
                )}
              </div>
              {unreadCount > 0 ? (
                <>
                  <p className="font-medium mb-1">
                    You have {unreadCount} unread message
                    {unreadCount > 1 ? "s" : ""}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Check your conversation with support
                  </p>
                </>
              ) : (
                <p className="text-muted-foreground mb-4">
                  Have a question? We&apos;re here to help!
                </p>
              )}
              <Button asChild>
                <Link href="/dashboard/chat">
                  {unreadCount > 0 ? "View Messages" : "Start Chat"}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
