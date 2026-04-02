import { useQuery } from "@tanstack/react-query";

import api from "@/lib/api";
import { API_ROUTES } from "@/lib/routes";
import { IDashboardMetricItem, IDashboardStats } from "@/lib/types";

export const useAdminStats = () =>
  useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data } = await api.get(API_ROUTES.admin.dashboard.STATS);
      return data.data as IDashboardStats;
    },
  });

export const useAdminMetrics = ({
  startDate,
  endDate,
}: {
  startDate: Date;
  endDate: Date;
}) =>
  useQuery({
    queryKey: ["admin-metrics", startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams({
        startDate: startDate.toISOString().split("T")[0],
        endDate: endDate.toISOString().split("T")[0],
      });
      const { data } = await api.get(
        `${API_ROUTES.admin.dashboard.METRICS}?${params}`,
      );
      return data.data as IDashboardMetricItem[];
    },
  });
