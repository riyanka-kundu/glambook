import { useEffect, useState } from "react";

import { getSocket } from "@/lib/socket";
import { ChatEventEnum } from "@/lib/types";

export function useUnreadCount() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const fetchUnreadCount = () => {
      socket.emit(
        ChatEventEnum.GET_UNREAD_COUNT,
        {},
        (response: { success: boolean; count: number }) => {
          if (response.success) {
            setUnreadCount(response.count);
          }
        },
      );
    };

    const handleReceiveMessage = () => {
      fetchUnreadCount();
    };

    socket.on(ChatEventEnum.CONNECT, fetchUnreadCount);
    socket.on(ChatEventEnum.RECEIVE_MESSAGE, handleReceiveMessage);

    if (socket.connected) {
      fetchUnreadCount();
    }

    return () => {
      socket.off(ChatEventEnum.CONNECT, fetchUnreadCount);
      socket.off(ChatEventEnum.RECEIVE_MESSAGE, handleReceiveMessage);
    };
  }, []);

  return unreadCount;
}
