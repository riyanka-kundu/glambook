"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { CreditCard, ExternalLink } from "lucide-react";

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

import { useDebounced } from "@/hooks/use-debounced";
import { useAdminTransactions } from "@/hooks/use-transactions";
import { ITransaction, TransactionStatusEnum } from "@/lib/types";
import { useEffect, useState } from "react";

const statusVariants: Record<
  TransactionStatusEnum,
  "default" | "secondary" | "destructive" | "outline"
> = {
  [TransactionStatusEnum.PENDING]: "secondary",
  [TransactionStatusEnum.COMPLETED]: "default",
  [TransactionStatusEnum.FAILED]: "destructive",
  [TransactionStatusEnum.REFUNDED]: "outline",
};

export default function AdminTransactionsPage() {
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
  } = useAdminTransactions({
    search: debouncedSearch,
    status: status === "ALL" ? "" : status,
  });

  const pages = data?.pages || [];
  const pageIndex = page - 1;
  const currentPageData = pages[pageIndex] || pages[0];

  const transactions = currentPageData?.items || [];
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

  const columns: ColumnDef<ITransaction>[] = [
    {
      header: "Customer",
      accessorFn: (row) => row.user.name,
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.user.name || "N/A"}</p>
          <p className="text-sm text-muted-foreground">
            {row.original.user.email}
          </p>
        </div>
      ),
    },
    {
      header: "Amount",
      accessorKey: "amount",
      cell: ({ row }) => (
        <span className="font-medium">
          {Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
          }).format(Number(row.getValue("amount")))}
        </span>
      ),
    },
    {
      header: "Payment Method",
      accessorKey: "cardBrand",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <CreditCard className="size-4 text-muted-foreground" />
          <span className="capitalize text-sm">
            {row.original.cardBrand || "Card"}
          </span>
          {row.original.cardLast4 && (
            <span className="text-sm text-muted-foreground">
              **** {row.original.cardLast4}
            </span>
          )}
        </div>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }) => (
        <Badge
          variant={
            statusVariants[row.getValue("status") as TransactionStatusEnum]
          }
        >
          {row.getValue("status")}
        </Badge>
      ),
    },
    {
      header: "Receipt",
      accessorKey: "receiptUrl",
      cell: ({ row }) => {
        const receiptUrl = row.getValue("receiptUrl") as string | null;
        return receiptUrl ? (
          <Button variant="ghost" size="icon" asChild className="size-8">
            <a href={receiptUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
              <span className="sr-only">View Receipt</span>
            </a>
          </Button>
        ) : null;
      },
    },
    {
      header: "Date",
      accessorKey: "createdAt",
      cell: ({ row }) =>
        format(new Date(row.getValue("createdAt")), "MMM dd, yyyy"),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Transactions</h1>
        <p className="mt-2 text-muted-foreground">
          View all payment transactions
        </p>
      </div>

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        total={total}
        placeholder="Search by customer..."
        itemName="transaction"
      >
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {Object.values(TransactionStatusEnum).map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableFilters>

      <DataTable columns={columns} data={transactions} isLoading={isLoading} />

      <TablePagination
        hasPreviousPage={hasPreviousPage}
        hasNextPage={hasNextPage}
        currentPage={pageIndex}
        totalPages={totalPages}
        onPrevPage={handlePrevPage}
        onNextPage={handleNextPage}
        isFetchingNextPage={isFetchingNextPage}
      />
    </div>
  );
}
