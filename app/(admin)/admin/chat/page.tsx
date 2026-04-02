"use client";

import { Check, CheckCheck, Plus, Send, User as UserIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

import { useUser } from "@/hooks/use-auth";
import { useDebounced } from "@/hooks/use-debounced";
import { getSocket, reconnectSocket } from "@/lib/socket";
import { ChatEventEnum, IMessage, IUser, TChatApiResponse } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/utils";

interface Conversation {
  user: IUser;
  lastMessage?: {
    content: string;
    createdAt: string;
    isRead: boolean;
    isSender: boolean;
  };
}

export default function AdminChatPage() {
  const { data: user } = useUser();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<IUser[]>([]);
  const debouncedSearch = useDebounced(searchQuery, 300);

  const fetchConversations = useCallback(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.emit(
      ChatEventEnum.GET_CONVERSATIONS,
      {},
      (response: TChatApiResponse<{ conversations: Conversation[] }>) => {
        if ("success" in response && response.success) {
          setConversations(response.conversations);
        }
      },
    );
  }, []);

  const loadHistory = useCallback((otherUser: IUser) => {
    setSelectedUser(otherUser);
    setIsTyping(false);
    const socket = getSocket();
    if (!socket) return;

    socket.emit(
      ChatEventEnum.GET_HISTORY,
      { otherUserId: otherUser.id },
      (response: TChatApiResponse<{ messages: IMessage[] }>) => {
        if ("success" in response && response.success) {
          setMessages(response.messages);
          socket.emit(ChatEventEnum.MARK_AS_READ, {
            otherUserId: otherUser.id,
          });
        } else if ("error" in response) {
          toast.error(response.error);
        }
      },
    );
  }, []);

  useEffect(() => {
    if (!debouncedSearch) {
      return;
    }

    const socket = getSocket();
    if (!socket) return;

    socket.emit(
      ChatEventEnum.SEARCH_USERS,
      { query: debouncedSearch },
      (response: TChatApiResponse<{ users: IUser[] }>) => {
        if ("success" in response && response.success) {
          setSearchResults(response.users);
        }
      },
    );
  }, [debouncedSearch]);

  useEffect(() => {
    const socket = reconnectSocket();
    if (!socket) return;

    const handleConnect = () => {
      setIsConnected(true);
      fetchConversations();
    };

    const handleDisconnect = () => setIsConnected(false);

    socket.on(ChatEventEnum.CONNECT, handleConnect);
    socket.on(ChatEventEnum.DISCONNECT, handleDisconnect);

    return () => {
      socket.off(ChatEventEnum.CONNECT, handleConnect);
      socket.off(ChatEventEnum.DISCONNECT, handleDisconnect);
    };
  }, [fetchConversations]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleReceiveMessage = (message: IMessage) => {
      if (
        selectedUser &&
        (message.sender.id === selectedUser.id ||
          message.receiver.id === selectedUser.id)
      ) {
        setMessages((prev) => [...prev, message]);
        if (message.sender.id === selectedUser.id) {
          socket.emit(ChatEventEnum.MARK_AS_READ, {
            otherUserId: selectedUser.id,
          });
        }
      }
      fetchConversations();
    };

    const handleReceiveTyping = ({ userId }: { userId: string }) => {
      if (selectedUser && userId === selectedUser.id) {
        setIsTyping(true);
      }
    };

    const handleReceiveStopTyping = ({ userId }: { userId: string }) => {
      if (selectedUser && userId === selectedUser.id) {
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
  }, [selectedUser, fetchConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);

    if (!selectedUser) return;

    const socket = getSocket();
    if (!socket) return;

    socket.emit(ChatEventEnum.TYPING, { receiverId: selectedUser.id });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit(ChatEventEnum.STOP_TYPING, { receiverId: selectedUser.id });
    }, 1000);
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedUser) return;

    const socket = getSocket();
    if (!socket) return;

    const content = newMessage;
    setNewMessage("");
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    socket.emit(ChatEventEnum.STOP_TYPING, { receiverId: selectedUser.id });

    socket.emit(
      ChatEventEnum.SEND_MESSAGE,
      {
        receiverId: selectedUser.id,
        content: content,
      },
      (response: TChatApiResponse<{ message: IMessage }>) => {
        if ("success" in response && response.success) {
          setMessages((prev) => [...prev, response.message]);
          fetchConversations();
        } else if ("error" in response) {
          toast.error(response.error);
          setNewMessage(content);
        }
      },
    );
  };

  const handleStartChat = (user: IUser) => {
    loadHistory(user);
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] gap-4">
      <div className="w-1/4 border-r pr-4 flex flex-col">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Conversations</h2>
            <div className="flex items-center gap-2 mt-2">
              {isConnected ? (
                <span className="h-2 w-2 rounded-full bg-green-500" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-red-500" />
              )}
              <span className="text-xs text-muted-foreground">
                {isConnected ? "Connected" : "Disconnected"}
              </span>
            </div>
          </div>

          <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
            <DialogTrigger asChild>
              <Button size="icon" variant="outline">
                <Plus className="size-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Chat</DialogTitle>
              </DialogHeader>
              <Command shouldFilter={false}>
                <CommandInput
                  placeholder="Search users..."
                  value={searchQuery}
                  onValueChange={(val) => {
                    setSearchQuery(val);
                    if (!val) setSearchResults([]);
                  }}
                />
                <CommandList>
                  <CommandEmpty>No users found.</CommandEmpty>
                  <CommandGroup heading="Results">
                    {searchResults.map((user) => (
                      <CommandItem
                        key={user.id}
                        onSelect={() => handleStartChat(user)}
                      >
                        <UserIcon className="mr-2 size-4" />
                        <span>{user.name || user.email}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </DialogContent>
          </Dialog>
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-2">
            {conversations.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No conversations yet
              </p>
            ) : (
              conversations.map((conv) => {
                const otherUser = conv.user;
                const isSelected = selectedUser?.id === otherUser.id;
                return (
                  <div
                    key={otherUser.id}
                    onClick={() => loadHistory(otherUser)}
                    className={`p-3 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${isSelected ? "bg-muted" : ""}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium">
                        {otherUser.name || otherUser.email}
                      </span>
                      {conv.lastMessage && (
                        <span className="text-[10px] text-muted-foreground">
                          {formatDate(conv.lastMessage.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {conv.lastMessage?.content || "No messages"}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col">
        {!selectedUser ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
            <p>Select a conversation to start chatting</p>
          </div>
        ) : (
          <>
            <div className="border-b pb-4 mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserIcon className="size-8 p-1 bg-muted rounded-full" />
                <div>
                  <h3 className="font-bold">{selectedUser.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedUser.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto rounded-lg border bg-card p-4 mb-4 shadow-sm">
              <div className="space-y-4">
                {messages.length === 0 && (
                  <p className="text-center text-muted-foreground py-10">
                    No messages yet. Say hello!
                  </p>
                )}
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
                          className={`max-w-[70%] rounded-lg px-4 py-2 shadow-sm ${
                            msg.sender.id === user?.id
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          <p>{msg.content}</p>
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
                    <div className="bg-muted max-w-[70%] rounded-lg px-4 py-2 shadow-sm">
                      <p className="text-sm text-muted-foreground italic animate-pulse">
                        Typing...
                      </p>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="flex gap-2">
              <Input
                value={newMessage}
                onChange={handleInputChange}
                placeholder="Type a message..."
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <Button onClick={sendMessage} disabled={!newMessage.trim()}>
                <Send className="size-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
