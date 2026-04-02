"use client";

import { Check, CheckCheck, Send, User as UserIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useUser } from "@/hooks/use-auth";
import { getSocket, reconnectSocket } from "@/lib/socket";
import {
  ChatEventEnum,
  IMessage,
  IUser,
  TChatApiResponse,
  UserRoleEnum,
} from "@/lib/types";
import { formatDate, formatTime } from "@/lib/utils";

interface IConversation {
  user: IUser;
  lastMessage?: {
    content: string;
    createdAt: string;
    isRead: boolean;
    isSender: boolean;
  };
}

export default function ChatPage() {
  const { data: user } = useUser();
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [adminUser, setAdminUser] = useState<IUser | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const loadHistory = useCallback((otherUserId: string) => {
    setIsTyping(false);
    const socket = getSocket();
    if (!socket) return;

    socket.emit(
      ChatEventEnum.GET_HISTORY,
      { otherUserId },
      (response: TChatApiResponse<{ messages: IMessage[] }>) => {
        if ("success" in response && response.success) {
          setMessages(response.messages);
          socket.emit(ChatEventEnum.MARK_AS_READ, { otherUserId });
        } else if ("error" in response) {
          toast.error(response.error);
        }
      },
    );
  }, []);

  useEffect(() => {
    const socket = reconnectSocket();
    if (!socket) return;

    const handleConnect = () => {
      setIsConnected(true);
    };

    const handleDisconnect = () => setIsConnected(false);

    socket.on(ChatEventEnum.CONNECT, handleConnect);
    socket.on(ChatEventEnum.DISCONNECT, handleDisconnect);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off(ChatEventEnum.CONNECT, handleConnect);
      socket.off(ChatEventEnum.DISCONNECT, handleDisconnect);
    };
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleReceiveMessage = (message: IMessage) => {
      if (
        adminUser &&
        (message.sender.id === adminUser.id ||
          message.receiver.id === adminUser.id)
      ) {
        setIsTyping(false);
        setMessages((prev) => [...prev, message]);
        if (message.sender.id === adminUser.id) {
          socket.emit(ChatEventEnum.MARK_AS_READ, {
            otherUserId: adminUser.id,
          });
        }
      }
    };

    const handleReceiveTyping = ({ userId }: { userId: string }) => {
      if (adminUser && userId === adminUser.id) {
        setIsTyping(true);
      }
    };

    const handleReceiveStopTyping = ({ userId }: { userId: string }) => {
      if (adminUser && userId === adminUser.id) {
        setIsTyping(false);
      }
    };

    socket.on(ChatEventEnum.RECEIVE_MESSAGE, handleReceiveMessage);
    socket.on(ChatEventEnum.RECEIVE_TYPING, handleReceiveTyping);
    socket.on(ChatEventEnum.RECEIVE_STOP_TYPING, handleReceiveStopTyping);

    return () => {
      socket.off(ChatEventEnum.RECEIVE_MESSAGE, handleReceiveMessage);
      socket.off(ChatEventEnum.RECEIVE_TYPING, handleReceiveTyping);
      socket.off(ChatEventEnum.RECEIVE_STOP_TYPING, handleReceiveStopTyping);
    };
  }, [adminUser]);

  useEffect(() => {
    if (!isConnected) return;
    const socket = getSocket();
    if (!socket) return;

    socket.emit(
      ChatEventEnum.GET_CONVERSATIONS,
      {},
      (response: TChatApiResponse<{ conversations: IConversation[] }>) => {
        if ("success" in response && response.success) {
          const adminConv = response.conversations.find(
            (c) => c.user && c.user.role === UserRoleEnum.ADMIN,
          );

          if (adminConv && adminConv.user) {
            const admin = adminConv.user;
            setAdminUser(admin);
            loadHistory(admin.id);
            return;
          }
        }

        socket.emit(
          ChatEventEnum.SEARCH_USERS,
          { query: "" },
          (res: TChatApiResponse<{ users: IUser[] }>) => {
            if ("success" in res && res.success && res.users.length > 0) {
              const admin = res.users.find(
                (u) => u.role === UserRoleEnum.ADMIN,
              );

              const targetUser = admin || res.users[0];
              if (targetUser) {
                setAdminUser(targetUser);
                loadHistory(targetUser.id);
              }
            }
          },
        );
      },
    );
  }, [isConnected, loadHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);

    if (!adminUser) return;

    const socket = getSocket();
    if (!socket) return;

    socket.emit(ChatEventEnum.TYPING, { receiverId: adminUser.id });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit(ChatEventEnum.STOP_TYPING, { receiverId: adminUser.id });
    }, 1000);
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !adminUser) return;

    const socket = getSocket();
    if (!socket) return;

    const content = newMessage;
    setNewMessage("");
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    socket.emit(ChatEventEnum.STOP_TYPING, { receiverId: adminUser.id });

    socket.emit(
      ChatEventEnum.SEND_MESSAGE,
      {
        receiverId: adminUser.id,
        content: content,
      },
      (response: TChatApiResponse<{ message: IMessage }>) => {
        if ("success" in response && response.success) {
          setMessages((prev) => [...prev, response.message]);
        } else if ("error" in response) {
          toast.error(response.error);
          setNewMessage(content);
        }
      },
    );
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] flex-col">
      <div className="mb-4">
        <h1 className="text-3xl font-bold">Support Chat</h1>
        <p className="mt-2 text-muted-foreground flex items-center gap-2">
          {adminUser
            ? adminUser.role === UserRoleEnum.ADMIN
              ? "Chatting with Customer Support"
              : `Chatting with ${adminUser.name || "Support"}`
            : "Connecting to support..."}
          {!isConnected && (
            <span className="text-yellow-600 text-xs">(Connecting...)</span>
          )}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto rounded-lg border bg-card p-4 shadow-sm">
        {!adminUser ? (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <p>Looking for available support agents...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <div className="text-center">
              <UserIcon className="mx-auto size-12 mb-2 opacity-50" />
              <p>Start a conversation with Support</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, index) => {
              const currentDate = new Date(msg.createdAt).toDateString();
              const prevDate =
                index > 0
                  ? new Date(messages[index - 1].createdAt).toDateString()
                  : null;
              const showDateSeparator = currentDate !== prevDate;

              return (
                <div key={msg.id}>
                  {showDateSeparator && (
                    <div className="flex items-center gap-4 my-4">
                      <div className="flex-1 h-px bg-border" />
                      <span className="text-xs text-muted-foreground px-2">
                        {formatDate(msg.createdAt)}
                      </span>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                  )}
                  <div
                    className={`flex ${
                      msg.sender.id === user?.id
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[75%] rounded-lg px-4 py-2 shadow-sm ${
                        msg.sender.id === user?.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <div
                        className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${msg.sender.id === user?.id ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                      >
                        <span>{formatTime(msg.createdAt)}</span>
                        {msg.sender.id === user?.id &&
                          (msg.isRead ? (
                            <CheckCheck className="size-3.5 text-sky-400" />
                          ) : (
                            <Check className="size-3.5" />
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-muted max-w-[75%] rounded-lg px-4 py-2 shadow-sm">
                  <p className="text-sm text-muted-foreground italic animate-pulse">
                    Support is typing...
                  </p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <Input
          value={newMessage}
          onChange={handleInputChange}
          placeholder={adminUser ? "Type your message..." : "Connecting..."}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          disabled={!isConnected || !adminUser}
        />
        <Button
          onClick={sendMessage}
          disabled={!isConnected || !adminUser || !newMessage.trim()}
        >
          <Send className="size-4" />
          <span className="sr-only">Send</span>
        </Button>
      </div>
    </div>
  );
}
