import { clsx, type ClassValue } from "clsx";
import { format, parseISO } from "date-fns";
import { enIN } from "date-fns/locale";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatTime = (dateString: string) => {
  return format(parseISO(dateString), "hh:mm a", { locale: enIN });
};

export const formatDate = (dateString: string) => {
  return format(parseISO(dateString), "dd/MM/yyyy", { locale: enIN });
};
