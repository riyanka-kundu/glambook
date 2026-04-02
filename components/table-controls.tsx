"use client";

import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TableFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;

  total: number;
  placeholder?: string;
  itemName?: string;
  children?: ReactNode;
  hideSearch?: boolean;
}

export function TableFilters({
  search,
  onSearchChange,
  total,
  placeholder = "Search...",
  itemName = "item",
  children,
  hideSearch = false,
}: TableFiltersProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex flex-1 items-center gap-4">
        {!hideSearch && (
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={placeholder}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        )}
        {children}
      </div>
      <div className="flex items-center gap-4">
        {total > 0 && (
          <p className="text-sm text-muted-foreground whitespace-nowrap">
            {total} {itemName}
            {total !== 1 ? "s" : ""} found
          </p>
        )}
      </div>
    </div>
  );
}

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  onPrevPage: () => void;
  onNextPage: () => void;
  isFetchingNextPage?: boolean;
}

export function TablePagination({
  currentPage,
  totalPages,
  hasNextPage,
  hasPreviousPage,
  onPrevPage,
  onNextPage,
  isFetchingNextPage = false,
}: TablePaginationProps) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        Page {currentPage + 1} of {Math.max(1, totalPages)}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="default"
          onClick={onPrevPage}
          disabled={!hasPreviousPage}
          className="px-8"
        >
          <ChevronLeft className="mr-2 size-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="default"
          onClick={onNextPage}
          disabled={!hasNextPage}
          className="px-8"
        >
          {isFetchingNextPage ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              Next
              <ChevronRight className="ml-2 size-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
