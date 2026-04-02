import api from "@/lib/api";
import { API_ROUTES } from "@/lib/routes";
import {
  IPaginationResponse,
  IPaymentSession,
  ITransaction,
  IUseTransactionsParams,
} from "@/lib/types";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const useAdminTransactions = ({
  limit = 10,
  search = "",
  status = "",
}: IUseTransactionsParams = {}) =>
  useInfiniteQuery({
    queryKey: ["admin-transactions", limit, search, status],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams();
      params.set("page", String(pageParam));
      params.set("limit", String(limit));
      if (search) params.set("search", search);
      if (status && status !== "ALL") params.set("status", status);

      const { data } = await api.get(
        `${API_ROUTES.admin.transactions.ALL_TRANSACTIONS}?${params}`,
      );
      return data.data as IPaginationResponse<ITransaction>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.totalPages) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
  });

export const useUserTransactions = ({
  limit = 10,
  status = "",
}: IUseTransactionsParams = {}) =>
  useInfiniteQuery({
    queryKey: ["user-transactions", limit, status],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams();
      params.set("page", String(pageParam));
      params.set("limit", String(limit));
      if (status && status !== "ALL") params.set("status", status);

      const { data } = await api.get(
        `${API_ROUTES.user.PAYMENT_HISTORY}?${params}`,
      );
      return data.data as IPaginationResponse<ITransaction>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.totalPages) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
  });

export const usePayment = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: async (appointmentId: string) => {
      const response = await api.post(API_ROUTES.user.PAYMENT, {
        appointmentId,
      });
      return response.data?.data as IPaymentSession;
    },
    onSuccess: async (response) => {
      const sessionId = response?.sessionId;

      if (sessionId) {
        toast.success("Redirecting to payment gateway...");
        window.location.href = response.url;
      } else {
        toast.success("Payment initiated. Please check your appointments.");
        router.push("/dashboard/appointments");
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          "Payment failed. You can retry from appointments page.",
      );
    },
  });
};
