"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { useDebounced } from "@/hooks/use-debounced";

import ServiceForm from "@/components/service-form";
import { TableFilters, TablePagination } from "@/components/table-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  useAdminServices,
  useCreateService,
  useDeleteService,
  useUpdateService,
} from "@/hooks/use-services";
import { IService } from "@/lib/types";
import { ServiceFormValues, serviceSchema } from "@/schema";

export default function AdminServicesPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<IService | null>(null);
  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      duration: "",
    },
  });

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
  } = useAdminServices({ search: debouncedSearch });

  const pages = data?.pages || [];
  const pageIndex = page - 1;
  const currentPageData = pages[pageIndex] || pages[0];
  const services = currentPageData?.items || [];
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

  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();

  const resetForm = () => {
    form.reset({
      name: "",
      description: "",
      price: "",
      duration: "",
    });
    setEditing(null);
    setIsOpen(false);
  };

  const handleEdit = (service: IService) => {
    setEditing(service);
    form.reset({
      name: service.name,
      description: service.description || "",
      price: service.price.toString(),
      duration: service.duration.toString(),
    });
    setIsOpen(true);
  };

  const columns: ColumnDef<IService>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("price"));
        const formatted = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(amount);
        return <div>{formatted}</div>;
      },
    },
    {
      accessorKey: "duration",
      header: "Duration",
      cell: ({ row }) => <div>{row.getValue("duration")} min</div>,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.getValue("isActive") ? "default" : "destructive"}>
          {row.getValue("isActive") ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const service = row.original;
        return (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleEdit(service)}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => deleteMutation.mutate(service.id)}
            >
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        );
      },
    },
  ];

  const onSubmit = (values: ServiceFormValues) => {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, data: values },
        {
          onSuccess: () => resetForm(),
        },
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => resetForm(),
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Services</h1>
          <p className="mt-2 text-muted-foreground">Manage salon services</p>
        </div>
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="mr-2 size-4" />
              Add Service
            </Button>
          </SheetTrigger>
          <SheetContent className="px-2">
            <SheetHeader>
              <SheetTitle>
                {editing ? "Edit Service" : "Add Service"}
              </SheetTitle>
            </SheetHeader>
            <ServiceForm onSubmit={onSubmit} editing={editing} form={form} />
          </SheetContent>
        </Sheet>
      </div>

      <TableFilters
        search={search}
        onSearchChange={setSearch}
        total={total}
        placeholder="Search services..."
        itemName="service"
      />

      <DataTable columns={columns} data={services} isLoading={isLoading} />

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
