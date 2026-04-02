import { useInfiniteQuery } from "@tanstack/react-query";

import api from "@/lib/api";
import { API_ROUTES } from "@/lib/routes";
import { IPaginationResponse, IUser, IUseUsersParams } from "@/lib/types";

export const useUsers = ({
  limit = 10,
  search = "",
  role = "",
}: IUseUsersParams = {}) =>
  useInfiniteQuery({
    queryKey: ["users", limit, search, role],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams();
      params.set("page", String(pageParam));
      params.set("limit", String(limit));
      if (search) params.set("search", search);
      const { data } = await api.get(
        `${API_ROUTES.admin.users.ALL_USERS}?${params}`,
      );
      return data.data as IPaginationResponse<IUser>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.totalPages) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
  });
