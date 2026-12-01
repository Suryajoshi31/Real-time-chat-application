import { useState, useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea";

const API_BASE = "http://localhost:5000";

export default function Chat() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState(new Set());
  const [typingUserIds, setTypingUserIds] = useState(new Set());

  const socketRef = useRef(null);
  const selectedUserIdRef = useRef(null);

  useEffect(() => {
    selectedUserIdRef.current = selectedUser?._id || null;
  }, [selectedUser]);

  const token = user?.token;
  const currentUserId = user?._id;

  // Fetch all other users from backend
  const fetchUsers = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoadingUsers(false);
    }
  }, [token, logout]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;
        if (res.status === 401) {
          logout();
          return;
        }
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        if (!cancelled) setUsers(data);
      } catch (error) {
        console.error("Error loading users:", error);
      } finally {
        if (!cancelled) setLoadingUsers(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  // Update sidebar preview & ordering when a message is sent or received
  const updateSidebarWithMessage = useCallback(
    (msg) => {
      const otherUserId =
        msg.sender === currentUserId ? msg.receiver : msg.sender;
      const isFromMe = msg.sender === currentUserId;
      const isOpenChat = selectedUserIdRef.current === otherUserId;

      setUsers((prev) => {
        const exists = prev.some((u) => u._id === otherUserId);
        if (!exists) {
          fetchUsers();
          return prev;
        }

        const updated = prev.map((u) => {
          if (u._id !== otherUserId) return u;
          return {
            ...u,
            lastMessage: isFromMe ? `You: ${msg.text}` : msg.text,
            lastMessageTime: msg.createdAt,
            unreadCount:
              !isFromMe && !isOpenChat ? (u.unreadCount || 0) + 1 : 0,
          };
        });

        updated.sort((a, b) => {
          if (a.lastMessageTime && b.lastMessageTime) {
            return new Date(b.lastMessageTime) - new Date(a.lastMessageTime);
          }
          if (a.lastMessageTime) return -1;
          if (b.lastMessageTime) return 1;
          return a.name.localeCompare(b.name);
        });

        return updated;
      });
    },
    [currentUserId, fetchUsers]
  );

  // Connect Socket.IO when authenticated
  useEffect(() => {
    if (!token) return;

    const socket = io(API_BASE, {
      auth: { token },
    });
    socketRef.current = socket;

    socket.on("onlineUsers", (ids) => {
      setOnlineUserIds(new Set(ids));
    });

    socket.on("userRegistered", (newUser) => {
      if (newUser._id === currentUserId) return;
      setUsers((prev) => {
        if (prev.some((u) => u._id === newUser._id)) return prev;
        return [...prev, newUser];
      });
    });

    socket.on("receiveMessage", (msg) => {
      const activeId = selectedUserIdRef.current;
      const belongsToActiveChat =
        activeId && (msg.sender === activeId || msg.receiver === activeId);

      if (belongsToActiveChat) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });

        if (msg.sender === activeId) {
          socket.emit("markAsRead", { senderId: activeId });
        }
      }

      updateSidebarWithMessage(msg);
    });

    socket.on("messagesRead", ({ readerId }) => {
      if (readerId === selectedUserIdRef.current) {
        setMessages((prev) =>
          prev.map((m) =>
            m.sender === currentUserId ? { ...m, read: true } : m
          )
        );
      }
    });

    socket.on("userTyping", ({ senderId }) => {
      setTypingUserIds((prev) => new Set(prev).add(senderId));
    });

    socket.on("userStopTyping", ({ senderId }) => {
      setTypingUserIds((prev) => {
        const next = new Set(prev);
        next.delete(senderId);
        return next;
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, currentUserId, updateSidebarWithMessage]);

  // Load conversation history whenever selectedUser changes
  const handleSelectUser = async (targetUser) => {
    setSelectedUser(targetUser);
    setLoadingMessages(true);
    setMessages([]);

    // Clear unread count locally immediately
    setUsers((prev) =>
      prev.map((u) =>
        u._id === targetUser._id ? { ...u, unreadCount: 0 } : u
      )
    );

    try {
      const res = await fetch(`${API_BASE}/api/messages/${targetUser._id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (res.status === 401) {
        logout();
        return;
      }
      if (!res.ok) throw new Error("Failed to load messages");
      const data = await res.json();
      setMessages(data);
    } catch (error) {
      console.error("Error loading messages:", error);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Send message over Socket.IO (with REST fallback if socket is reconnecting)
  const handleSendMessage = async (text) => {
    if (!selectedUser) return { ok: false, message: "No user selected" };
    const receiverId = selectedUser._id;

    if (socketRef.current?.connected) {
      return new Promise((resolve) => {
        socketRef.current.emit(
          "sendMessage",
          { receiverId, text },
          (response) => {
            if (response?.ok && response.message) {
              setMessages((prev) => {
                if (prev.some((m) => m._id === response.message._id)) {
                  return prev;
                }
                return [...prev, response.message];
              });
              updateSidebarWithMessage(response.message);
            }
            resolve(response || { ok: false, message: "No response" });
          }
        );
      });
    }

    // REST fallback if socket is disconnected
    try {
      const res = await fetch(`${API_BASE}/api/messages/${receiverId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, message: data.message || "Failed to send" };
      }
      setMessages((prev) => {
        if (prev.some((m) => m._id === data._id)) return prev;
        return [...prev, data];
      });
      updateSidebarWithMessage(data);
      return { ok: true, message: data };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  };

  const handleTyping = (isTyping) => {
    if (!socketRef.current?.connected || !selectedUser) return;
    socketRef.current.emit(isTyping ? "typing" : "stopTyping", {
      receiverId: selectedUser._id,
    });
  };

  return (
    <div className="h-screen bg-[#e8e8e8] flex items-center justify-center p-2 md:p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-6xl h-[95vh] flex overflow-hidden">
        <Sidebar
          users={users}
          selectedUser={selectedUser}
          onSelectUser={handleSelectUser}
          onlineUserIds={onlineUserIds}
          loadingUsers={loadingUsers}
        />
        <ChatArea
          key={selectedUser?._id || "empty"}
          selectedUser={selectedUser}
          currentUserId={user?._id}
          messages={messages}
          loadingMessages={loadingMessages}
          isOnline={selectedUser ? onlineUserIds.has(selectedUser._id) : false}
          isTyping={selectedUser ? typingUserIds.has(selectedUser._id) : false}
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
          onBack={() => setSelectedUser(null)}
        />
      </div>
    </div>
  );
}
