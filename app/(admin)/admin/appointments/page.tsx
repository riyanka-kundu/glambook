"use client";

import { useDebounced } from "@/hooks/use-debounced";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import Link from "next/link";
import { useEffect, useState } from "react";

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

import {
  useAdminAppointments,
  useAdminAppointmentUpdate,
} from "@/hooks/use-appointments";
import { AppointmentStatusEnum, IAppointment } from "@/lib/types";

const statusVariants: Record<
  AppointmentStatusEnum,
  "default" | "secondary" | "destructive" | "outline"
> = {
  [AppointmentStatusEnum.PENDING]: "secondary",
  [AppointmentStatusEnum.CONFIRMED]: "outline",
  [AppointmentStatusEnum.COMPLETED]: "default",
  [AppointmentStatusEnum.CANCELLED]: "destructive",
};

export default function AdminAppointmentsPage() {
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
    hasPreviousPage,
    isFetchingNextPage,
  } = useAdminAppointments({
    search: debouncedSearch,
    limit: 10,
    status: status === "ALL" ? "" : status,
  });
  const updateMutation = useAdminAppointmentUpdate();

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
      header: "Customer",
      accessorFn: (row) => row.user?.name,
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.user?.name || "N/A"}</p>
          <p className="text-sm text-muted-foreground">
            {row.original.user?.email}
          </p>
        </div>
      ),
    },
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
      header: "Total",
      accessorFn: (row) => row.services,
      cell: ({ row }) => (
        <div>
          $
          {row.original.services
            .reduce((sum, s) => sum + Number(s.price), 0)
            .toFixed(2)}
        </div>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }) => (
        <Select
          value={row.original.status}
          onValueChange={(value) =>
            updateMutation.mutate({
              id: row.original.id,
              status: value,
            })
          }
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.values(AppointmentStatusEnum).map((status) => (
              <SelectItem key={status} value={status}>
                <Badge
                  variant={statusVariants[status]}
                  className={
                    statusVariants[status] === "outline" ? "bg-background" : ""
                  }
                >
                  {status}
                </Badge>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <div className="text-right">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/admin/appointments/${row.original.id}`}>View</Link>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Appointments</h1>
        <p className="mt-2 text-muted-foreground">Manage all appointments</p>
      </div>

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        total={total}
        placeholder="Search by customer..."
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
