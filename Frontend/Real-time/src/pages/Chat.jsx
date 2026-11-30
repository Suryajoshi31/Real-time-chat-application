import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea";

export default function Chat() {
  const [selectedChat, setSelectedChat] = useState(0);

  // Placeholder chat list data
  const chatList = [
    {
      initials: "AS",
      color: "bg-yellow-400",
      lastMessage: "I pushed the typing indicator branch",
      time: "10:21",
      online: true,
      unread: 0,
    },
    {
      initials: "DT",
      color: "bg-purple-300",
      lastMessage: "You: Love the green accent. Shipping it ...",
      time: "09:30",
      online: true,
      unread: 0,
    },
    {
      initials: "PT",
      color: "bg-blue-200",
      lastMessage: "Yes! See you at 4",
      time: "Mon",
      online: false,
      unread: 0,
    },
    {
      initials: "RG",
      color: "bg-green-300",
      lastMessage: "CORS error for the socket origin",
      time: "08:41",
      online: true,
      unread: 5,
    },
    {
      initials: "MO",
      color: "bg-pink-300",
      lastMessage: "Call me when you are free",
      time: "Sun",
      online: false,
      unread: 0,
    },
  ];

  // Placeholder messages for the selected chat
  const messages = [
    { id: 1, text: "Did you check the new API routes?", sent: false, time: "10:12" },
    { id: 2, text: "Yes, auth middleware is working now", sent: true, time: "10:14", read: true },
    { id: 3, text: "Nice. Socket events next?", sent: false, time: "10:20" },
    { id: 4, text: "I pushed the typing indicator branch", sent: false, time: "10:21" },
  ];

  return (
    <div className="h-screen bg-[#e8e8e8] flex items-center justify-center p-2 md:p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-6xl h-[95vh] flex overflow-hidden">
        <Sidebar
          chatList={chatList}
          selectedChat={selectedChat}
          onSelectChat={setSelectedChat}
        />
        <ChatArea
          chat={chatList[selectedChat]}
          messages={messages}
        />
      </div>
    </div>
  );
}
