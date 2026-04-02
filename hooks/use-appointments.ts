import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";

import api from "@/lib/api";
import { API_ROUTES } from "@/lib/routes";
import {
  IAppointment,
  IPaginationResponse,
  ISlot,
  IUseUserAppointmentsParams,
} from "@/lib/types";

export const useAppointmentSlots = ({
  selectedDate,
  selectedServices,
}: {
  selectedDate: Date | undefined;
  selectedServices: string[];
}) =>
  useQuery({
    queryKey: ["slots", selectedDate, selectedServices],
    queryFn: async () => {
      if (!selectedDate || selectedServices.length === 0) return [];
      const response = await api.post(API_ROUTES.user.APPOINTMENT_SLOTS, {
        date: format(selectedDate, "yyyy-MM-dd"),
        serviceIds: selectedServices,
      });
      return response.data.data?.slots as ISlot[];
    },
    enabled: !!selectedDate && selectedServices.length > 0,
  });

export const useAppointmentCreation = ({
  selectedServices,
  selectedDate,
  selectedSlot,
  notes,
  setBookingData,
}: {
  selectedServices: string[];
  selectedDate: Date | undefined;
  selectedSlot: string;
  notes?: string;
  setBookingData: (data: IAppointment | null) => void;
}) =>
  useMutation({
    mutationFn: async () => {
      return api.post(API_ROUTES.user.APPOINTMENTS, {
        serviceIds: selectedServices,
        date: format(selectedDate!, "yyyy-MM-dd"),
        slotTime: selectedSlot,
        notes: notes || undefined,
      });
    },
    onSuccess: (response: { data: { data: IAppointment } }) => {
      setBookingData(response.data.data);
      toast.success("Appointment booked! Please complete payment.");
    },
    onError: () => {
      toast.error("Failed to book appointment");
    },
  });

export const useAdminAppointments = ({
  limit = 10,
  search = "",
  status = "",
}: IUseUserAppointmentsParams = {}) =>
  useInfiniteQuery({
    queryKey: ["admin-appointments", limit, search, status],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams();
      params.set("page", String(pageParam));
      params.set("limit", String(limit));
      if (search) params.set("search", search);
      if (status && status !== "ALL") params.set("status", status);

      const { data } = await api.get(
        `${API_ROUTES.admin.appointments.ALL_APPOINTMENTS}?${params}`,
      );
      return data.data as IPaginationResponse<IAppointment>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.totalPages) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
  });

export const useAdminAppointmentUpdate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(API_ROUTES.admin.appointments.APPOINTMENT_BY_ID(id), {
        status,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-appointments"] });
      toast.success("Appointment updated!");
    },
    onError: () => toast.error("Failed to update appointment"),
  });
};

export const useUserAppointments = ({
  limit = 10,
  search = "",
  status = "",
}: IUseUserAppointmentsParams = {}) =>
  useInfiniteQuery({
    queryKey: ["appointments", limit, search, status],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams();
      params.set("page", String(pageParam));
      params.set("limit", String(limit));
      if (search) params.set("search", search);
      if (status && status !== "ALL") params.set("status", status);

      const { data } = await api.get(
        `${API_ROUTES.user.APPOINTMENTS}?${params}`,
      );
      return data.data as IPaginationResponse<IAppointment>;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.totalPages) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
  });

export const useUserAppointment = (id: string) =>
  useQuery({
    queryKey: ["appointment", id],
    queryFn: async () => {
      const { data } = await api.get(API_ROUTES.user.APPOINTMENT_BY_ID(id));
      return data.data as IAppointment;
    },
    enabled: !!id,
  });

export const useAdminAppointment = (id: string) =>
  useQuery({
    queryKey: ["admin-appointment", id],
    queryFn: async () => {
      const { data } = await api.get(
        API_ROUTES.admin.appointments.APPOINTMENT_BY_ID(id),
      );
      return data.data as IAppointment;
    },
    enabled: !!id,
  });
