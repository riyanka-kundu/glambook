import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import api from "@/lib/api";
import { API_ROUTES } from "@/lib/routes";
import {
  IPaginationResponse,
  IService,
  IUseAdminServicesParams,
} from "@/lib/types";
import { ServiceFormValues } from "@/schema";

export const useUserServices = () =>
  useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const response = await api.get(API_ROUTES.user.SERVICES);
      console.log(response.data.data.items);
      return response.data.data.items as IService[];
    },
  });

export const useAdminServices = ({
  limit = 10,
  search = "",
  isActive = "",
}: IUseAdminServicesParams = {}) =>
  useInfiniteQuery({
    queryKey: ["admin-services", limit, search, isActive],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams();
      params.set("page", String(pageParam));
      params.set("limit", String(limit));
      if (search) params.set("search", search);
      if (isActive && isActive !== "ALL") params.set("isActive", isActive);

      const { data } = await api.get(
        `${API_ROUTES.admin.services.ALL_SERVICES}?${params}`
      );
      return data.data as IPaginationResponse<IService>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.totalPages) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
  });

export const useCreateService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ServiceFormValues) =>
      api.post(API_ROUTES.admin.services.ALL_SERVICES, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      toast.success("Service created!");
    },
    onError: () => toast.error("Failed to create service"),
  });
};

export const useUpdateService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ServiceFormValues }) =>
      api.patch(API_ROUTES.admin.services.SERVICE_BY_ID(id), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      toast.success("Service updated!");
    },
    onError: () => toast.error("Failed to update service"),
  });
};

export const useDeleteService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api.delete(API_ROUTES.admin.services.SERVICE_BY_ID(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      toast.success("Service deleted!");
    },
    onError: () => toast.error("Failed to delete service"),
  });
};
