import { useState, useEffect, useRef } from "react";
import {
  getInitials,
  getAvatarColor,
  formatMessageTime,
  formatDateLabel,
  formatFileSize,
} from "../utils/chatHelpers";

const QUICK_EMOJIS = ["😀", "😂", "❤️", "👍", "🔥", "🎉", "🙏", "😎", "👋", "✨"];
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB

function renderTextWithLinks(text, isSent) {
  const parts = text.split(/(https?:\/\/[^\s<>"{}|\\^`[\]]+)/gi);
  return parts.map((part, idx) => {
    if (/^https?:\/\//i.test(part)) {
      const cleanUrl = part.replace(/[.,!?;:)]+$/, "");
      const trailing = part.slice(cleanUrl.length);
      return (
        <span key={idx}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline break-all ${
              isSent ? "text-gray-900 font-medium" : "text-blue-600"
            }`}
          >
            {cleanUrl}
          </a>
          {trailing}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function ChatArea({
  selectedUser,
  currentUserId,
  messages,
  loadingMessages,
  isOnline,
  isTyping,
  showInfoPanel,
  onToggleInfo,
  onSendMessage,
  onTyping,
  onBack,
}) {
  const [text, setText] = useState("");
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const lastTypingEmitRef = useRef(0);
  const isTypingActiveRef = useRef(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      clearTimeout(typingTimeoutRef.current);
      if (isTypingActiveRef.current) {
        isTypingActiveRef.current = false;
        onTyping?.(false);
      }
    };
  }, [onTyping]);

  const stopTypingNow = () => {
    clearTimeout(typingTimeoutRef.current);
    if (isTypingActiveRef.current) {
      isTypingActiveRef.current = false;
      lastTypingEmitRef.current = 0;
      onTyping?.(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setText(value);
    if (!selectedUser) return;

    if (!value.trim()) {
      stopTypingNow();
      return;
    }

    const now = Date.now();
    if (!isTypingActiveRef.current || now - lastTypingEmitRef.current > 700) {
      isTypingActiveRef.current = true;
      lastTypingEmitRef.current = now;
      onTyping?.(true);
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      stopTypingNow();
    }, 1500);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > MAX_ATTACHMENT_BYTES) {
      setSendError("File size must be 5 MB or less.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const mimeType = file.type || "application/octet-stream";
      const isMedia =
        mimeType.startsWith("image/") || mimeType.startsWith("video/");
      setPendingAttachment({
        url: reader.result,
        name: file.name,
        mimeType,
        size: file.size,
        kind: isMedia ? "media" : "file",
      });
      setSendError("");
    };
    reader.onerror = () => {
      setSendError("Could not read selected file.");
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if ((!trimmed && !pendingAttachment) || !selectedUser || sending) return;

    setSending(true);
    setSendError("");
    setShowEmojiPicker(false);
    stopTypingNow();

    const result = await onSendMessage(trimmed, pendingAttachment);
    if (result?.ok) {
      setText("");
      setPendingAttachment(null);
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
          Pick a friend from the sidebar or click + to add a new friend and
          start messaging.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`${
        showInfoPanel ? "hidden md:flex" : "flex"
      } flex-1 h-full min-h-0 flex-col bg-[#fafafa] rounded-none md:rounded-l-none ${
        showInfoPanel ? "md:rounded-r-none" : "md:rounded-r-2xl"
      } min-w-0`}
    >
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

        {/* Info Icon Button (Top Right of Chat Box) */}
        <button
          type="button"
          onClick={onToggleInfo}
          className={`w-9 h-9 flex items-center justify-center rounded-xl border transition cursor-pointer ${
            showInfoPanel
              ? "bg-[#f4fad9] border-[#c8e64a] text-gray-900"
              : "border-gray-200 hover:bg-gray-100 text-gray-500"
          }`}
          title="Conversation info (media, files, links & delete)"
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
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 md:px-6 py-4 space-y-3">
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
                    className={`max-w-[85%] sm:max-w-[75%] min-w-0 px-3.5 sm:px-4 py-2.5 rounded-2xl [overflow-wrap:anywhere] ${
                      isSent
                        ? "bg-[#c8e64a] rounded-br-sm"
                        : "bg-white shadow-sm border border-gray-100 rounded-bl-sm"
                    }`}
                  >
                    {/* Attachment rendering */}
                    {msg.attachment?.url &&
                      (msg.attachment.kind === "media" ? (
                        <div className="mb-1.5">
                          {msg.attachment.mimeType?.startsWith("video/") ? (
                            <video
                              src={msg.attachment.url}
                              controls
                              className="rounded-xl max-h-60 max-w-full"
                            />
                          ) : (
                            <a
                              href={msg.attachment.url}
                              download={msg.attachment.name}
                              title="Click to download image"
                            >
                              <img
                                src={msg.attachment.url}
                                alt={msg.attachment.name}
                                className="rounded-xl max-h-60 max-w-full object-cover"
                              />
                            </a>
                          )}
                        </div>
                      ) : (
                        <a
                          href={msg.attachment.url}
                          download={msg.attachment.name}
                          className={`flex items-center gap-2.5 p-2 rounded-xl mb-1.5 ${
                            isSent ? "bg-[#b9d73b]" : "bg-gray-100"
                          }`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5 text-gray-700 shrink-0"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                            />
                          </svg>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-gray-900 truncate">
                              {msg.attachment.name}
                            </p>
                            <p className="text-[10px] text-gray-600">
                              {formatFileSize(msg.attachment.size)}
                            </p>
                          </div>
                        </a>
                      ))}

                    {/* Text with clickable links */}
                    {msg.text && (
                      <p
                        className={`text-sm ${
                          isSent ? "text-gray-900" : "text-gray-800"
                        }`}
                      >
                        {renderTextWithLinks(msg.text, isSent)}
                      </p>
                    )}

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
            <div className="bg-white shadow-sm border border-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#9ab82c] animate-bounce [animation-delay:0ms]"></span>
                <span className="w-2 h-2 rounded-full bg-[#9ab82c] animate-bounce [animation-delay:150ms]"></span>
                <span className="w-2 h-2 rounded-full bg-[#9ab82c] animate-bounce [animation-delay:300ms]"></span>
              </div>
              <span className="text-xs text-gray-500">
                {selectedUser.name} is typing...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="px-3 sm:px-4 md:px-6 py-3 md:py-4 bg-white border-t border-gray-200 relative shrink-0">
        {/* Emoji Picker Popover */}
        {showEmojiPicker && (
          <div className="absolute bottom-16 left-2 right-2 sm:bottom-20 sm:left-12 sm:right-auto bg-white border border-gray-200 rounded-2xl shadow-lg p-2 flex flex-wrap gap-1.5 z-20">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  setText((prev) => prev + emoji);
                  setShowEmojiPicker(false);
                }}
                className="w-8 h-8 hover:bg-gray-100 rounded-lg text-lg flex items-center justify-center cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Pending Attachment Preview */}
        {pendingAttachment && (
          <div className="mb-2.5 px-3 py-2 bg-gray-100 rounded-xl flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {pendingAttachment.kind === "media" &&
              pendingAttachment.mimeType?.startsWith("image/") ? (
                <img
                  src={pendingAttachment.url}
                  alt={pendingAttachment.name}
                  className="w-9 h-9 rounded-lg object-cover shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-gray-600 shrink-0 text-xs font-bold">
                  FILE
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">
                  {pendingAttachment.name}
                </p>
                <p className="text-[10px] text-gray-500">
                  {formatFileSize(pendingAttachment.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPendingAttachment(null)}
              className="text-gray-400 hover:text-gray-600 text-xs px-1.5 cursor-pointer"
              title="Remove attachment"
            >
              ✕
            </button>
          </div>
        )}

        {sendError && (
          <p className="text-xs text-red-500 mb-2">{sendError}</p>
        )}

        <form onSubmit={handleSend} className="flex items-center gap-2 sm:gap-3 min-w-0">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Attachment Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-gray-400 hover:text-gray-600 transition cursor-pointer shrink-0"
            title="Attach media or file"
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
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            className="text-gray-400 hover:text-gray-600 transition cursor-pointer shrink-0"
            title="Insert emoji"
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
            className="flex-1 min-w-0 px-3 sm:px-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c8e64a] transition"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={(!text.trim() && !pendingAttachment) || sending}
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
