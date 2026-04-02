"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { CreditCard } from "lucide-react";
import Link from "next/link";

import { TableFilters, TablePagination } from "@/components/table-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useUserAppointments } from "@/hooks/use-appointments";
import { useDebounced } from "@/hooks/use-debounced";
import { usePayment } from "@/hooks/use-transactions";
import { AppointmentStatusEnum, IAppointment } from "@/lib/types";
import { useEffect, useState } from "react";

const statusVariants: Record<
  AppointmentStatusEnum,
  "default" | "secondary" | "destructive" | "outline"
> = {
  [AppointmentStatusEnum.PENDING]: "secondary",
  [AppointmentStatusEnum.CONFIRMED]: "outline",
  [AppointmentStatusEnum.COMPLETED]: "default",
  [AppointmentStatusEnum.CANCELLED]: "destructive",
};

export default function AppointmentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 500);
  const [status, setStatus] = useState("ALL");

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    hasPreviousPage,
  } = useUserAppointments({
    search: debouncedSearch,
    status: status === "ALL" ? "" : status,
  });
  const payMutation = usePayment();

  const pages = data?.pages || [];
  const pageIndex = page - 1;
  const currentPageData = pages[pageIndex] || pages[0];
  const appointments = currentPageData?.items || [];
  const meta = currentPageData?.meta;
  const totalPages = meta?.totalPages || 1;
  const total = meta?.total || 0;

  const handleNextPage = async () => {
    if (pageIndex + 1 < pages.length) {
      setPage(page + 1);
    } else if (hasNextPage) {
      await fetchNextPage();
      setPage(page + 1);
    }
  };

  const handlePrevPage = () => {
    setPage(Math.max(1, page - 1));
  };

  const columns: ColumnDef<IAppointment>[] = [
    {
      header: "Date",
      accessorKey: "date",
      cell: ({ row }) => format(new Date(row.getValue("date")), "MMM dd, yyyy"),
    },
    {
      header: "Time",
      accessorKey: "slotTime",
    },
    {
      header: "Services",
      accessorFn: (row) => row.services,
      cell: ({ row }) => (
        <div>{row.original.services.map((s) => s.name).join(", ")}</div>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }) => (
        <Badge
          variant={
            statusVariants[row.getValue("status") as AppointmentStatusEnum]
          }
        >
          {row.getValue("status")}
        </Badge>
      ),
    },
    {
      header: "Total",
      accessorFn: (row) => row.services,
      cell: ({ row }) => {
        const total = row.original.services.reduce(
          (sum, s) => sum + Number(s.price),
          0,
        );
        return (
          <div>
            {Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: "INR",
            }).format(Number(total))}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const appointment = row.original;
        return (
          <div className="flex justify-end gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/dashboard/appointments/${appointment.id}`}>
                View Details
              </Link>
            </Button>
            {appointment.status === AppointmentStatusEnum.PENDING && (
              <Button
                size="sm"
                onClick={() => payMutation.mutate(appointment.id)}
                disabled={payMutation.isPending}
              >
                <CreditCard className="mr-2 size-3" />
                {payMutation.isPending ? "Processing..." : "Pay Now"}
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Appointments</h1>
        <p className="mt-2 text-muted-foreground">
          View and manage your bookings
        </p>
      </div>

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        total={total}
        placeholder="Search appointments..."
        itemName="appointment"
      >
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {Object.values(AppointmentStatusEnum).map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableFilters>

      <DataTable columns={columns} data={appointments} isLoading={isLoading} />

      <TablePagination
        hasNextPage={hasNextPage}
        hasPreviousPage={hasPreviousPage}
        currentPage={pageIndex}
        totalPages={totalPages}
        onPrevPage={handlePrevPage}
        onNextPage={handleNextPage}
        isFetchingNextPage={isFetchingNextPage}
      />
    </div>
  );
}
