import { useState, useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea";
import AddFriendModal from "../components/AddFriendModal";
import ConversationInfoPanel from "../components/ConversationInfoPanel";
import { getMessagePreview } from "../utils/chatHelpers";
import { API_BASE_URL } from "../config";

const API_BASE = API_BASE_URL;

export default function Chat() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState(new Set());
  const [typingUserIds, setTypingUserIds] = useState(new Set());
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(false);

  const socketRef = useRef(null);
  const selectedUserIdRef = useRef(null);
  const typingTimersRef = useRef(new Map());

  useEffect(() => {
    selectedUserIdRef.current = selectedUser?._id || null;
  }, [selectedUser]);

  const token = user?.token;
  const currentUserId = user?._id;

  // Fetch sidebar contacts from backend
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
            lastMessage: getMessagePreview(msg, currentUserId),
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

    const clearTypingFor = (senderId) => {
      const existingTimer = typingTimersRef.current.get(senderId);
      if (existingTimer) {
        clearTimeout(existingTimer);
        typingTimersRef.current.delete(senderId);
      }
      setTypingUserIds((prev) => {
        if (!prev.has(senderId)) return prev;
        const next = new Set(prev);
        next.delete(senderId);
        return next;
      });
    };

    socket.on("receiveMessage", (msg) => {
      clearTypingFor(msg.sender);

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

    socket.on("conversationDeleted", ({ byUserId, otherUserId }) => {
      const peerId = byUserId === currentUserId ? otherUserId : byUserId;
      if (peerId === selectedUserIdRef.current) {
        setMessages([]);
      }
      setUsers((prev) =>
        prev.map((u) =>
          u._id === peerId
            ? { ...u, lastMessage: "", lastMessageTime: null, unreadCount: 0 }
            : u
        )
      );
    });

    socket.on("userTyping", ({ senderId }) => {
      setTypingUserIds((prev) => {
        const next = new Set(prev);
        next.add(senderId);
        return next;
      });

      const prevTimer = typingTimersRef.current.get(senderId);
      if (prevTimer) clearTimeout(prevTimer);
      typingTimersRef.current.set(
        senderId,
        setTimeout(() => clearTypingFor(senderId), 3500)
      );
    });

    socket.on("userStopTyping", ({ senderId }) => {
      clearTypingFor(senderId);
    });

    const timersMap = typingTimersRef.current;
    return () => {
      timersMap.forEach((timer) => clearTimeout(timer));
      timersMap.clear();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, currentUserId, updateSidebarWithMessage]);

  // Load conversation history whenever selectedUser changes
  const handleSelectUser = async (targetUser) => {
    setSelectedUser(targetUser);
    setShowInfoPanel(false);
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
        headers: { Authorization: `Bearer ${token}` },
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

  // Add or update friend from AddFriendModal and open chat
  const handleFriendAdded = (addedFriend) => {
    setUsers((prev) => {
      const exists = prev.some((u) => u._id === addedFriend._id);
      if (exists) {
        return prev.map((u) => (u._id === addedFriend._id ? addedFriend : u));
      }
      return [addedFriend, ...prev];
    });
    handleSelectUser(addedFriend);
  };

  // Send message over Socket.IO (with REST fallback if socket is reconnecting)
  const handleSendMessage = async (text, attachment = null) => {
    if (!selectedUser) return { ok: false, message: "No user selected" };
    const receiverId = selectedUser._id;

    if (socketRef.current?.connected) {
      return new Promise((resolve) => {
        socketRef.current.emit(
          "sendMessage",
          { receiverId, text, attachment },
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
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text, attachment }),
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

  // Delete all messages in the selected conversation
  const handleDeleteConversation = async () => {
    if (!selectedUser) return;
    try {
      const res = await fetch(`${API_BASE}/api/messages/${selectedUser._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        return;
      }
      if (!res.ok) throw new Error("Failed to delete conversation");

      setMessages([]);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === selectedUser._id
            ? { ...u, lastMessage: "", lastMessageTime: null, unreadCount: 0 }
            : u
        )
      );
      setShowInfoPanel(false);
    } catch (error) {
      console.error("Delete conversation error:", error);
    }
  };

  const handleTyping = useCallback((isTyping) => {
    const targetId = selectedUserIdRef.current;
    if (!socketRef.current?.connected || !targetId) return;
    socketRef.current.emit(isTyping ? "typing" : "stopTyping", {
      receiverId: targetId,
    });
  }, []);

  return (
    <div className="h-[100dvh] bg-[#e8e8e8] flex items-center justify-center p-0 md:p-4 overflow-hidden">
      <div className="bg-white rounded-none md:rounded-2xl shadow-lg w-full max-w-6xl h-full md:h-[95dvh] flex overflow-hidden">
        <Sidebar
          users={users}
          selectedUser={selectedUser}
          onSelectUser={handleSelectUser}
          onOpenAddFriend={() => setShowAddFriend(true)}
          onlineUserIds={onlineUserIds}
          typingUserIds={typingUserIds}
          loadingUsers={loadingUsers}
        />
        <ChatArea
          key={selectedUser?._id || "empty"}
          selectedUser={selectedUser}
          currentUserId={currentUserId}
          messages={messages}
          loadingMessages={loadingMessages}
          isOnline={selectedUser ? onlineUserIds.has(selectedUser._id) : false}
          isTyping={selectedUser ? typingUserIds.has(selectedUser._id) : false}
          showInfoPanel={showInfoPanel}
          onToggleInfo={() => setShowInfoPanel((prev) => !prev)}
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
          onBack={() => {
            setSelectedUser(null);
            setShowInfoPanel(false);
          }}
        />
        {selectedUser && showInfoPanel && (
          <ConversationInfoPanel
            selectedUser={selectedUser}
            isOnline={onlineUserIds.has(selectedUser._id)}
            messages={messages}
            onClose={() => setShowInfoPanel(false)}
            onDeleteConversation={handleDeleteConversation}
          />
        )}
      </div>

      <AddFriendModal
        isOpen={showAddFriend}
        token={token}
        onlineUserIds={onlineUserIds}
        onClose={() => setShowAddFriend(false)}
        onFriendAdded={handleFriendAdded}
      />
    </div>
  );
}
