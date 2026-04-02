"use client";

import { format } from "date-fns";
import { Calendar as CalendarIcon, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

import {
  useAppointmentCreation,
  useAppointmentSlots,
} from "@/hooks/use-appointments";
import { useUserServices } from "@/hooks/use-services";
import { usePayment } from "@/hooks/use-transactions";
import { IAppointment, ISlot } from "@/lib/types";

export default function BookAppointmentPage() {
  const router = useRouter();
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [bookingData, setBookingData] = useState<IAppointment | null>(null);

  const { data: services, isLoading: loadingServices } = useUserServices();
  const { data: slots, isLoading: loadingSlots } = useAppointmentSlots({
    selectedDate,
    selectedServices,
  });

  const createMutation = useAppointmentCreation({
    selectedDate,
    selectedServices,
    selectedSlot,
    setBookingData,
    notes,
  });

  const payMutation = usePayment();

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
    setSelectedSlot("");
  };

  const getSlotStyle = (slot: ISlot): React.CSSProperties => {
    if (slot.available === 0) {
      return {
        borderColor: "var(--slot-danger)",
        backgroundColor: "var(--slot-danger-bg)",
        color: "var(--slot-danger-foreground)",
        cursor: "not-allowed",
      };
    }

    const availabilityPercent = (slot.available / slot.maxBookings) * 100;

    if (availabilityPercent <= 25) {
      return {
        borderColor: "var(--slot-caution)",
        backgroundColor: "var(--slot-caution-bg)",
        color: "var(--slot-caution-foreground)",
      };
    } else if (availabilityPercent <= 50) {
      return {
        borderColor: "var(--slot-warning)",
        backgroundColor: "var(--slot-warning-bg)",
        color: "var(--slot-warning-foreground)",
      };
    } else {
      return {
        borderColor: "var(--slot-success)",
        backgroundColor: "var(--slot-success-bg)",
        color: "var(--slot-success-foreground)",
      };
    }
  };

  const totalPrice =
    services
      ?.filter((s) => selectedServices.includes(s.id))
      .reduce((sum, s) => sum + Number(s.price), 0) || 0;

  const totalDuration =
    services
      ?.filter((s) => selectedServices.includes(s.id))
      .reduce((sum, s) => sum + s.duration, 0) || 0;

  const canBook = selectedServices.length > 0 && selectedDate && selectedSlot;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Book Appointment</h1>
        <p className="mt-2 text-muted-foreground">
          Select services, pick a date and time
        </p>
      </div>

      {/* Step 1: Select Services */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">1. Select Services</h2>
        {loadingServices ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services?.length === 0 ? (
              <p className="text-center text-muted-foreground">
                No services available
              </p>
            ) : (
              services?.map((service) => (
                <button
                  key={service.id}
                  onClick={() => toggleService(service.id)}
                  className={`relative rounded-lg border p-4 text-left transition-colors ${
                    selectedServices.includes(service.id)
                      ? "border-primary bg-primary/5"
                      : "hover:border-primary/50"
                  }`}
                >
                  {selectedServices.includes(service.id) && (
                    <div className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" />
                    </div>
                  )}
                  <h3 className="font-medium">{service.name}</h3>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-primary font-semibold">
                      {Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                      }).format(Number(service.price))}
                    </span>
                    <span className="text-muted-foreground">
                      {service.duration} min
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Step 2: Select Date */}
      {selectedServices.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">2. Select Date</h2>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-64 justify-start">
                <CalendarIcon className="mr-2 size-4" />
                {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  setSelectedDate(date);
                  setSelectedSlot("");
                }}
                disabled={(date) => date < new Date()}
              />
            </PopoverContent>
          </Popover>
        </div>
      )}

      {/* Step 3: Select Time Slot */}
      {selectedDate && selectedServices.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">3. Select Time</h2>
          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
            <div className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded border"
                style={{
                  borderColor: "var(--slot-success)",
                  backgroundColor: "var(--slot-success-bg)",
                }}
              ></div>
              <span>High availability</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded border"
                style={{
                  borderColor: "var(--slot-warning)",
                  backgroundColor: "var(--slot-warning-bg)",
                }}
              ></div>
              <span>Medium</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded border"
                style={{
                  borderColor: "var(--slot-caution)",
                  backgroundColor: "var(--slot-caution-bg)",
                }}
              ></div>
              <span>Low</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded border"
                style={{
                  borderColor: "var(--slot-danger)",
                  backgroundColor: "var(--slot-danger-bg)",
                }}
              ></div>
              <span>Full</span>
            </div>
          </div>
          {loadingSlots ? (
            <div className="flex flex-wrap gap-2">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-24" />
              ))}
            </div>
          ) : slots && slots.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.time}
                  disabled={slot.available === 0}
                  onClick={() => setSelectedSlot(slot.time)}
                  className={`min-w-24 px-4 py-3 rounded-lg border-2 transition-all ${
                    selectedSlot === slot.time
                      ? "border-primary bg-primary text-primary-foreground shadow-md"
                      : ""
                  }`}
                  style={
                    selectedSlot === slot.time ? undefined : getSlotStyle(slot)
                  }
                >
                  <div className="font-semibold">{slot.time}</div>
                  <div className="text-xs mt-1">
                    {slot.available === 0 ? (
                      <span className="font-medium">Full</span>
                    ) : (
                      <span
                        className={slot.available <= 2 ? "font-medium" : ""}
                      >
                        {slot.available} left
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">
              No available slots for this date
            </p>
          )}
        </div>
      )}

      {/* Step 4: Notes (Optional) */}
      {selectedSlot && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">4. Notes (Optional)</h2>
          <div>
            <Label>Add any special requests</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special requests or preferences..."
              className="mt-2"
            />
          </div>
        </div>
      )}

      {/* Summary & Book */}
      {selectedServices.length > 0 && (
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-xl font-semibold mb-4">Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Services:</span>
              <span>
                {services
                  ?.filter((s) => selectedServices.includes(s.id))
                  .map((s) => s.name)
                  .join(", ") || "-"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date:</span>
              <span>{selectedDate ? format(selectedDate, "PPP") : "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Time:</span>
              <span>{selectedSlot || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration:</span>
              <span>{totalDuration} min</span>
            </div>
            <div className="flex justify-between border-t pt-2 mt-2">
              <span className="font-semibold">Total:</span>
              <span className="font-semibold text-primary">
                {Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                }).format(Number(totalPrice))}
              </span>
            </div>
          </div>
          <Button
            className="w-full mt-4"
            disabled={!canBook || createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            {createMutation.isPending ? "Booking..." : "Book Appointment"}
          </Button>
        </div>
      )}

      {/* Payment Step */}
      {bookingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border bg-card p-6 shadow-lg">
            <h2 className="mb-4 text-2xl font-bold">Booking Confirmed!</h2>
            <p
              className="p-3 rounded-lg mb-4 text-sm font-medium border"
              style={{
                borderColor: "var(--slot-success)",
                backgroundColor: "var(--slot-success-bg)",
                color: "var(--slot-success-foreground)",
              }}
            >
              Your appointment has been booked successfully.
            </p>
            <div className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-muted-foreground">Amount to Pay:</span>
                  <span className="font-bold text-xl">
                    {Intl.NumberFormat("en-IN", {
                      style: "currency",
                      currency: "INR",
                    }).format(Number(totalPrice))}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Please complete the payment to confirm your slot.
                </p>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={() => payMutation.mutate(bookingData.id)}
                disabled={payMutation.isPending}
              >
                {payMutation.isPending ? "Processing Payment..." : "Pay Now"}
              </Button>

              <Button
                variant="ghost"
                className="w-full"
                onClick={() => router.push("/dashboard/appointments")}
              >
                Pay Later
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
