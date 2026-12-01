import { useState, useEffect, useRef } from "react";
import {
  getInitials,
  getAvatarColor,
  formatMessageTime,
  formatDateLabel,
} from "../utils/chatHelpers";

export default function ChatArea({
  selectedUser,
  currentUserId,
  messages,
  loadingMessages,
  isOnline,
  isTyping,
  onSendMessage,
  onTyping,
  onBack,
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleChange = (e) => {
    setText(e.target.value);
    if (!selectedUser) return;

    onTyping?.(true);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      onTyping?.(false);
    }, 1200);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !selectedUser || sending) return;

    setSending(true);
    setSendError("");
    clearTimeout(typingTimeoutRef.current);
    onTyping?.(false);

    const result = await onSendMessage(trimmed);
    if (result?.ok) {
      setText("");
    } else {
      setSendError(result?.message || "Failed to send message");
    }
    setSending(false);
  };

  if (!selectedUser) {
    return (
      <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-[#fafafa] rounded-r-2xl p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-[#c8e64a] flex items-center justify-center mb-4 shadow-sm">
          <div className="w-4 h-4 rounded-full bg-[#2d3a1a]"></div>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Select a conversation
        </h2>
        <p className="text-sm text-gray-500 max-w-xs">
          Pick a user from the sidebar on the left to start sending instant
          real-time messages.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#fafafa] rounded-2xl md:rounded-l-none md:rounded-r-2xl min-w-0">
      {/* Chat Header */}
      <div className="px-4 md:px-6 py-4 flex items-center justify-between border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 cursor-pointer"
              title="Back to chats"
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          )}

          <div className="relative shrink-0">
            <div
              className={`w-10 h-10 rounded-full ${getAvatarColor(
                selectedUser._id
              )} flex items-center justify-center`}
            >
              <span className="text-sm font-semibold text-gray-800">
                {getInitials(selectedUser.name)}
              </span>
            </div>
            <div
              className={`absolute bottom-0 left-0 w-3 h-3 rounded-full border-2 border-white ${
                isOnline ? "bg-green-500" : "bg-gray-300"
              }`}
            ></div>
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-gray-900 truncate">
              {selectedUser.name}
            </h2>
            <p
              className={`text-xs ${
                isTyping
                  ? "text-[#6b7a3a] font-medium"
                  : isOnline
                  ? "text-green-500"
                  : "text-gray-400"
              }`}
            >
              {isTyping ? "Typing..." : isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 space-y-3">
        {loadingMessages ? (
          <div className="h-full flex items-center justify-center text-sm text-gray-400">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <span className="px-4 py-1 bg-white rounded-full text-xs font-medium text-gray-500 shadow-sm border border-gray-100 mb-3">
              TODAY
            </span>
            <p className="text-sm text-gray-400">
              No messages yet. Say hi to {selectedUser.name}!
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isSent = msg.sender === currentUserId;
            const dateStr = new Date(msg.createdAt).toDateString();
            const prevDateStr =
              index > 0
                ? new Date(messages[index - 1].createdAt).toDateString()
                : "";
            const showDate = dateStr !== prevDateStr;

            return (
              <div key={msg._id}>
                {showDate && (
                  <div className="flex justify-center my-2">
                    <span className="px-4 py-1 bg-white rounded-full text-xs font-medium text-gray-500 shadow-sm border border-gray-100">
                      {formatDateLabel(msg.createdAt)}
                    </span>
                  </div>
                )}

                <div
                  className={`flex ${isSent ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[75%] px-4 py-2.5 rounded-2xl break-words ${
                      isSent
                        ? "bg-[#c8e64a] rounded-br-sm"
                        : "bg-white shadow-sm border border-gray-100 rounded-bl-sm"
                    }`}
                  >
                    <p
                      className={`text-sm ${
                        isSent ? "text-gray-900" : "text-gray-800"
                      }`}
                    >
                      {msg.text}
                    </p>
                    <div
                      className={`flex items-center gap-1 mt-1 ${
                        isSent ? "justify-end" : "justify-start"
                      }`}
                    >
                      <span
                        className={`text-[10px] ${
                          isSent ? "text-gray-600" : "text-gray-400"
                        }`}
                      >
                        {formatMessageTime(msg.createdAt)}
                      </span>
                      {isSent && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className={`w-3.5 h-3.5 ${
                            msg.read ? "text-green-700" : "text-gray-500"
                          }`}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2 12l5 5L18 6M8 12l5 5L24 6"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white shadow-sm border border-gray-100 px-4 py-2.5 rounded-2xl rounded-bl-sm text-xs text-gray-500">
              {selectedUser.name} is typing...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="px-4 md:px-6 py-4 bg-white border-t border-gray-200">
        {sendError && (
          <p className="text-xs text-red-500 mb-2">{sendError}</p>
        )}
        <form onSubmit={handleSend} className="flex items-center gap-3">
          {/* Attachment Button */}
          <button
            type="button"
            className="text-gray-400 hover:text-gray-600 transition cursor-pointer shrink-0"
            title="Attach file (coming soon)"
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
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
              />
            </svg>
          </button>

          {/* Emoji Button */}
          <button
            type="button"
            className="text-gray-400 hover:text-gray-600 transition cursor-pointer shrink-0"
            title="Emoji (coming soon)"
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
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={text}
            onChange={handleChange}
            placeholder={`Message ${selectedUser.name}...`}
            className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c8e64a] transition"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="w-10 h-10 rounded-full bg-[#c8e64a] hover:bg-[#b8d63a] disabled:opacity-50 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-gray-800"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
