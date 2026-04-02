"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { FileText } from "lucide-react";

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

import { useUserTransactions } from "@/hooks/use-transactions";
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

export default function PaymentHistoryPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");

  useEffect(() => {
    setPage(1);
  }, [status]);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    hasPreviousPage,
  } = useUserTransactions({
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
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => (
        <div>{format(new Date(row.original.createdAt), "MMM dd, yyyy")}</div>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => {
        return (
          <div>
            {Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: "INR",
            }).format(Number(row.original.amount))}
          </div>
        );
      },
    },
    {
      id: "paymentMethod",
      header: "Payment Method",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.cardBrand && (
            <span className="capitalize">{row.original.cardBrand}</span>
          )}
          {row.original.cardLast4 && (
            <span className="text-muted-foreground">
              •••• {row.original.cardLast4}
            </span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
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
      id: "actions",
      header: () => <div className="text-right">Receipt</div>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          {row.original.receiptUrl ? (
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-muted-foreground hover:text-primary"
            >
              <a
                href={row.original.receiptUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileText className="mr-2 size-4" />
                Receipt
              </a>
            </Button>
          ) : (
            <span className="text-sm text-muted-foreground">-</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Payment History</h1>
        <p className="mt-2 text-muted-foreground">
          View all your past transactions
        </p>
      </div>

      <TableFilters
        search=""
        onSearchChange={() => {}}
        total={total}
        placeholder=""
        itemName="transaction"
        hideSearch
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
