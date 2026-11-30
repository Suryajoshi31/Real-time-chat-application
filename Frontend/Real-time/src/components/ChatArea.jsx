import { useState } from "react";

export default function ChatArea({ chat, messages }) {
  const [message, setMessage] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    // Will handle sending later
    setMessage("");
  };

  return (
    <div className="flex-1 flex flex-col bg-[#fafafa] rounded-r-2xl">
      {/* Chat Header */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`w-10 h-10 rounded-full ${chat?.color || "bg-yellow-400"} flex items-center justify-center`}>
              <span className="text-sm font-semibold text-gray-800">
                {chat?.initials || "?"}
              </span>
            </div>
            {chat?.online && (
              <div className="absolute bottom-0 left-0 w-3 h-3 rounded-full bg-green-500 border-2 border-white"></div>
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Chat
            </h2>
            <p className="text-xs text-green-500">
              {chat?.online ? "Online" : "Offline"}
            </p>
          </div>
        </div>
        <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition text-gray-400 cursor-pointer">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {/* Date Separator */}
        <div className="flex justify-center">
          <span className="px-4 py-1 bg-white rounded-full text-xs font-medium text-gray-500 shadow-sm border border-gray-100">
            TODAY
          </span>
        </div>

        {/* Messages */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sent ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                msg.sent
                  ? "bg-[#c8e64a] rounded-br-sm"
                  : "bg-white shadow-sm border border-gray-100 rounded-bl-sm"
              }`}
            >
              <p className={`text-sm ${msg.sent ? "text-gray-900" : "text-gray-800"}`}>
                {msg.text}
              </p>
              <div className={`flex items-center gap-1 mt-1 ${msg.sent ? "justify-end" : "justify-start"}`}>
                <span className={`text-[10px] ${msg.sent ? "text-gray-600" : "text-gray-400"}`}>
                  {msg.time}
                </span>
                {msg.sent && msg.read && (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-green-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2 12l5 5L18 6M8 12l5 5L24 6" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Message Input */}
      <div className="px-6 py-4 bg-white border-t border-gray-200">
        <form onSubmit={handleSend} className="flex items-center gap-3">
          {/* Attachment Button */}
          <button type="button" className="text-gray-400 hover:text-gray-600 transition cursor-pointer shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>

          {/* Emoji Button */}
          <button type="button" className="text-gray-400 hover:text-gray-600 transition cursor-pointer shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c8e64a] transition"
          />

          {/* Send Button */}
          <button
            type="submit"
            className="w-10 h-10 rounded-full bg-[#c8e64a] hover:bg-[#b8d63a] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-800" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
