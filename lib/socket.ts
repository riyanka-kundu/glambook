import { ChatEventEnum } from "@/lib/types";
import { io, Socket } from "socket.io-client";
import { getAuthToken } from "./api";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

let socket: Socket | null = null;

export const getSocket = (): Socket | null => {
  if (typeof window === "undefined") return null;

  if (!socket) {
    const token = getAuthToken();
    if (!token) return null;

    socket = io(SOCKET_URL, {
      auth: { token },
      withCredentials: true,
      transports: ["websocket", "polling"],
      autoConnect: true,
    });

    socket.on(ChatEventEnum.CONNECT, () => {
      console.log("Socket connected:", socket?.id);
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err);
    });
  }

  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const reconnectSocket = (): Socket | null => {
  disconnectSocket();
  return getSocket();
};
