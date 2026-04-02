"use client";

import {
  ArrowLeft,
  Calendar,
  Clock,
  CreditCard,
  FileText,
  User,
} from "lucide-react";
import Link from "next/link";
import { use } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAdminAppointment,
  useAdminAppointmentUpdate,
} from "@/hooks/use-appointments";
import { AppointmentStatusEnum } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const statusVariants: Record<
  AppointmentStatusEnum,
  "default" | "secondary" | "destructive" | "outline"
> = {
  [AppointmentStatusEnum.PENDING]: "secondary",
  [AppointmentStatusEnum.CONFIRMED]: "outline",
  [AppointmentStatusEnum.COMPLETED]: "default",
  [AppointmentStatusEnum.CANCELLED]: "destructive",
};

export default function AdminAppointmentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: appointment, isLoading, error } = useAdminAppointment(id);
  const updateMutation = useAdminAppointmentUpdate();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-8 w-48" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/appointments">
            <ArrowLeft className="mr-2 size-4" />
            Back to Appointments
          </Link>
        </Button>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Appointment not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const total = appointment.services.reduce(
    (sum, s) => sum + Number(s.price),
    0,
  );

  const totalDuration = appointment.services.reduce(
    (sum, s) => sum + s.duration,
    0,
  );

  const handleStatusChange = (status: string) => {
    updateMutation.mutate({ id: appointment.id, status });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon">
            <Link href="/admin/appointments">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Appointment Details</h1>
            <p className="text-sm text-muted-foreground">
              Booked on {formatDate(appointment.createdAt)}
            </p>
          </div>
        </div>
        <Badge
          variant={statusVariants[appointment.status]}
          className="text-sm px-3 py-1"
        >
          {appointment.status.charAt(0).toUpperCase() +
            appointment.status.slice(1)}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="size-5" />
              Appointment Information
            </CardTitle>
            <CardDescription>Details about the scheduled visit</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                  <Calendar className="size-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">{formatDate(appointment.date)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                  <Clock className="size-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Time</p>
                  <p className="font-medium">{appointment.slotTime}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                  <Clock className="size-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">{totalDuration} minutes</p>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-3">Services</h3>
              <div className="space-y-3">
                {appointment.services.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">{service.name}</p>
                      {service.description && (
                        <p className="text-sm text-muted-foreground">
                          {service.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {service.duration} minutes
                      </p>
                    </div>
                    <p className="font-semibold">
                      {Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                      }).format(Number(service.price))}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {appointment.notes && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <FileText className="size-4" />
                    Notes
                  </h3>
                  <p className="text-muted-foreground rounded-lg bg-muted p-3">
                    {appointment.notes}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Update Status</CardTitle>
              <CardDescription>Change appointment status</CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                value={appointment.status}
                onValueChange={handleStatusChange}
                disabled={updateMutation.isPending}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={AppointmentStatusEnum.PENDING}>
                    Pending
                  </SelectItem>
                  <SelectItem value={AppointmentStatusEnum.CONFIRMED}>
                    Confirmed
                  </SelectItem>
                  <SelectItem value={AppointmentStatusEnum.COMPLETED}>
                    Completed
                  </SelectItem>
                  <SelectItem value={AppointmentStatusEnum.CANCELLED}>
                    Cancelled
                  </SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="size-5" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span>{appointment.user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span>{appointment.user.email}</span>
              </div>
              {appointment.user.phone && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone</span>
                  <span>{appointment.user.phone}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-5" />
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {appointment.services.map((service) => (
                  <div
                    key={service.id}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-muted-foreground">
                      {service.name}
                    </span>
                    <span>
                      {Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                      }).format(Number(service.price))}
                    </span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>
                  {Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                  }).format(total)}
                </span>
              </div>

              {appointment.payment &&
                appointment.payment.status === "completed" && (
                  <div className="rounded-lg bg-green-500/10 p-4 text-green-700 dark:text-green-400">
                    <div className="flex items-center gap-2 mb-2 font-medium">
                      <div className="size-2 rounded-full bg-green-500" />
                      Payment Completed
                    </div>
                    {appointment.payment.cardBrand &&
                      appointment.payment.cardLast4 && (
                        <div className="text-sm flex items-center gap-2 opacity-90">
                          <CreditCard className="size-4" />
                          <span className="capitalize">
                            {appointment.payment.cardBrand}
                          </span>{" "}
                          ending **** {appointment.payment.cardLast4}
                        </div>
                      )}
                    {appointment.payment.receiptUrl && (
                      <Button
                        variant="link"
                        className="p-0 h-auto text-green-700 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 mt-2 text-sm"
                        asChild
                      >
                        <a
                          href={appointment.payment.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View Receipt
                        </a>
                      </Button>
                    )}
                  </div>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
