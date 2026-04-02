"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";

import api, { clearAuthToken, getAuthToken, setAuthToken } from "@/lib/api";
import { API_ROUTES } from "@/lib/routes";
import { IUser } from "@/lib/types";
import { LoginFormValues, RegisterFormValues } from "@/schema";

export const authKeys = {
  user: ["user"] as const,
};

export function useUser() {
  return useQuery({
    queryKey: authKeys.user,
    queryFn: async (): Promise<IUser | null> => {
      if (!getAuthToken()) return null;

      try {
        const { data } = await api.get<{ data: { user: IUser } }>(
          API_ROUTES.user.PROFILE,
        );
        return data?.data?.user || (data as unknown as IUser);
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: LoginFormValues) => {
      const res = await api.post(API_ROUTES.auth.LOGIN, data);
      const token = res.data?.data?.accessToken || res.data?.accessToken;
      if (token) setAuthToken(token);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.user });
      router.push("/dashboard");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      throw new Error(error.response?.data?.message || "Login failed");
    },
  });
}

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterFormValues) =>
      api.post(API_ROUTES.auth.REGISTER, data),
    onSuccess: () => router.push("/login"),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      await api.post(API_ROUTES.auth.LOGOUT);
      clearAuthToken();
    },
    onSettled: () => {
      queryClient.setQueryData(authKeys.user, null);
      router.push("/login");
    },
  });
}
