export enum UserRoleEnum {
  ADMIN = "admin",
  USER = "user",
}

export interface IUser {
  id: string;
  email: string;
  role: UserRoleEnum;
  name: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IService {
  id: string;
  name: string;
  description: string | null;
  price: number;
  duration: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum AppointmentStatusEnum {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
}

export enum TransactionStatusEnum {
  PENDING = "pending",
  COMPLETED = "completed",
  FAILED = "failed",
  REFUNDED = "refunded",
}

export interface IAppointment {
  id: string;
  user: IUser;
  services: IService[];
  date: string;
  slotTime: string;
  status: AppointmentStatusEnum;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  payment?: {
    status: TransactionStatusEnum;
    amount: string;
    cardLast4?: string;
    cardBrand?: string;
    receiptUrl?: string;
  };
}

export interface ITransaction {
  id: string;
  user: IUser;
  appointment: IAppointment | null;
  amount: number;
  stripePaymentId: string | null;
  status: TransactionStatusEnum;
  createdAt: string;
  cardLast4?: string;
  cardBrand?: string;
  receiptUrl?: string;
}

export interface IMessage {
  id: string;
  sender: IUser;
  receiver: IUser;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface ISlot {
  time: string;
  available: number;
  maxBookings: number;
}

export interface IPaymentSession {
  transaction: ITransaction;
  url: string;
  sessionId: string;
}

export type TChatApiResponse<T> = ({ success: true } & T) | { error: string };

export enum ChatEventEnum {
  GET_HISTORY = "getHistory",
  GET_CONVERSATIONS = "getConversations",
  SEARCH_USERS = "searchUsers",
  SEND_MESSAGE = "sendMessage",
  TYPING = "typing",
  STOP_TYPING = "stopTyping",
  CONNECT = "connect",
  DISCONNECT = "disconnect",
  RECEIVE_MESSAGE = "receiveMessage",
  RECEIVE_TYPING = "receiveTyping",
  RECEIVE_STOP_TYPING = "receiveStopTyping",
  MARK_AS_READ = "markAsRead",
  GET_UNREAD_COUNT = "getUnreadCount",
}

export interface IDashboardStats {
  totalServices: number;
  totalCustomers: number;
  upcomingAppointments: number;
  totalRevenue: number;
}

export interface IDashboardMetricItem {
  date: string;
  revenue: number;
  appointments: {
    upcoming: number;
    completed: number;
  };
  newUsers: number;
}

interface BasePaginationSearch {
  search?: string;
}

interface BasePaginationLimit {
  limit?: number;
}

export interface IUseAdminServicesParams
  extends BasePaginationLimit, BasePaginationSearch {
  isActive?: string;
}

export interface IUseTransactionsParams
  extends BasePaginationLimit, BasePaginationSearch {
  status?: string;
}

export interface IUseUsersParams
  extends BasePaginationLimit, BasePaginationSearch {
  role?: string;
}

export interface IUseUserAppointmentsParams
  extends BasePaginationLimit, BasePaginationSearch {
  status?: string;
}

export interface IPaginationResponse<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
