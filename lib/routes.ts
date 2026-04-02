export const API_ROUTES = {
  auth: {
    LOGIN: "/v1/auth/login",
    REGISTER: "/v1/auth/register",
    REFRESH: "/v1/auth/refresh",
    LOGOUT: "/v1/auth/logout",
  },
  user: {
    PROFILE: "/v1/auth/me",
    APPOINTMENTS: "/v1/user/appointments",
    APPOINTMENT_BY_ID: (id: string) => `/v1/user/appointments/${id}`,
    PAYMENT: "/v1/user/payments",
    SERVICES: "/v1/user/services",
    APPOINTMENT_SLOTS: "/v1/user/appointments/slots",
    PAYMENT_HISTORY: "/v1/user/payments/history",
  },
  PROFILE: "/v1/auth/me",
  admin: {
    services: {
      ALL_SERVICES: "/v1/admin/services",
      SERVICE_BY_ID: (id: string) => `/v1/admin/services/${id}`,
    },
    appointments: {
      ALL_APPOINTMENTS: "/v1/admin/appointments",
      APPOINTMENT_BY_ID: (id: string) => `/v1/admin/appointments/${id}`,
    },
    transactions: {
      ALL_TRANSACTIONS: "/v1/admin/transactions",
    },
    users: {
      ALL_USERS: "/v1/admin/users",
    },
    dashboard: {
      STATS: "/v1/admin/analytics/stats",
      METRICS: "/v1/admin/analytics/metrics",
    },
  },
} as const;
