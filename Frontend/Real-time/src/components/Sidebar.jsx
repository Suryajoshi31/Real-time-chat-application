import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getInitials,
  getAvatarColor,
  formatSidebarTime,
} from "../utils/chatHelpers";

export default function Sidebar({
  users,
  selectedUser,
  onSelectUser,
  onOpenAddFriend,
  onlineUserIds,
  typingUserIds,
  loadingUsers,
}) {
  const [search, setSearch] = useState("");
  const { user, logout } = useAuth();

  const filteredUsers = users.filter((u) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      u.name.toLowerCase().includes(query) ||
      (u.originalName && u.originalName.toLowerCase().includes(query)) ||
      u.email.toLowerCase().includes(query) ||
      (u.lastMessage && u.lastMessage.toLowerCase().includes(query))
    );
  });

  return (
    <div
      className={`${
        selectedUser ? "hidden md:flex" : "flex"
      } w-full md:w-[360px] lg:w-[400px] h-full min-h-0 border-r-0 md:border-r border-gray-200 flex-col bg-white rounded-none md:rounded-l-2xl shrink-0`}
    >
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#c8e64a] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#2d3a1a]"></div>
          </div>
          <span className="text-sm font-bold tracking-wider text-gray-800 uppercase">
            Pulse
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenAddFriend}
          className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-100 transition text-gray-600 cursor-pointer"
          title="Add friend to message"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m8-8H4"
            />
          </svg>
        </button>
      </div>

      {/* Search */}
      <div className="px-5 pb-3">
        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people or messages..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c8e64a] transition"
          />
        </div>
      </div>

      {/* Users / Chat List */}
      <div className="flex-1 overflow-y-auto">
        {loadingUsers ? (
          <div className="px-5 py-8 text-center text-sm text-gray-400">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-400">
            {users.length === 0
              ? "No friends yet. Click + above to add a friend to message!"
              : "No users match your search."}
          </div>
        ) : (
          filteredUsers.map((chatUser) => {
            const isSelected = selectedUser?._id === chatUser._id;
            const isOnline = onlineUserIds.has(chatUser._id);

            return (
              <div
                key={chatUser._id}
                onClick={() => onSelectUser(chatUser)}
                className={`flex items-center gap-3 px-5 py-3.5 cursor-pointer transition ${
                  isSelected
                    ? "bg-gray-50 border-l-[3px] border-[#c8e64a]"
                    : "hover:bg-gray-50 border-l-[3px] border-transparent"
                }`}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div
                    className={`w-11 h-11 rounded-full ${getAvatarColor(
                      chatUser._id
                    )} flex items-center justify-center`}
                  >
                    <span className="text-sm font-semibold text-gray-800">
                      {getInitials(chatUser.name)}
                    </span>
                  </div>
                  {/* Online indicator */}
                  <div
                    className={`absolute bottom-0 left-0 w-3 h-3 rounded-full border-2 border-white ${
                      isOnline ? "bg-green-500" : "bg-gray-300"
                    }`}
                  ></div>
                </div>

                {/* User info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">
                      {chatUser.name}
                    </h3>
                    <span className="text-xs text-gray-400 shrink-0 ml-2">
                      {formatSidebarTime(chatUser.lastMessageTime)}
                    </span>
                  </div>
                  {typingUserIds?.has(chatUser._id) ? (
                    <p className="text-xs text-[#6b7a3a] font-medium italic truncate mt-0.5">
                      typing...
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {chatUser.lastMessage || "Say hello to start chatting"}
                    </p>
                  )}
                </div>

                {/* Unread badge */}
                {chatUser.unreadCount > 0 && (
                  <div className="w-5 h-5 rounded-full bg-[#c8e64a] flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-gray-800">
                      {chatUser.unreadCount}
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Current User */}
      <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-full bg-[#c8e64a] flex items-center justify-center">
              <span className="text-xs font-semibold text-gray-800">
                {getInitials(user?.name)}
              </span>
            </div>
            <div className="absolute bottom-0 left-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white"></div>
          </div>
          <span className="text-sm font-medium text-gray-800 truncate">
            {user?.name || "User"}
          </span>
        </div>
        <button
          onClick={logout}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition text-gray-400 hover:text-gray-600 cursor-pointer shrink-0"
          title="Logout"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
