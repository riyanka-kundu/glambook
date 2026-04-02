import { z } from "zod";

export const registerSchema = z.object({
  email: z.email("Please enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[0-9]/, "Password must contain a number")
    .regex(/[^a-zA-Z0-9]/, "Password must contain a special character"),
  name: z.string(),
  phone: z.string().optional(),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const loginSchema = registerSchema.pick({
  email: true,
  password: true,
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const serviceSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters long"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters long"),
  price: z.string().min(1, "Price must be at least 1"),
  duration: z.string().min(1, "Duration must be at least 1"),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
