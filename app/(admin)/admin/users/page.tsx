"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

import { TableFilters, TablePagination } from "@/components/table-controls";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";

import { useDebounced } from "@/hooks/use-debounced";
import { useEffect, useState } from "react";

import { useUsers } from "@/hooks/use-users";
import { IUser, UserRoleEnum } from "@/lib/types";

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 500);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    hasPreviousPage,
  } = useUsers({ search: debouncedSearch });

  const pages = data?.pages || [];
  const pageIndex = page - 1;
  const currentPageData = pages[pageIndex] || pages[0];
  const users = currentPageData?.items || [];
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

  const columns: ColumnDef<IUser>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name") || "—"}</div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => <div>{row.getValue("phone") || "—"}</div>,
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => (
        <Badge
          variant={
            row.getValue("role") === UserRoleEnum.ADMIN
              ? "default"
              : "secondary"
          }
        >
          {row.getValue("role")}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Joined",
      cell: ({ row }) => (
        <div>{format(new Date(row.getValue("createdAt")), "MMM dd, yyyy")}</div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Users</h1>
        <p className="mt-2 text-muted-foreground">Manage registered users</p>
      </div>

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        total={total}
        placeholder="Search by name or email..."
        itemName="user"
      ></TableFilters>

      <DataTable columns={columns} data={users} isLoading={isLoading} />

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
