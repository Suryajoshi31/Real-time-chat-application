import { useState, useMemo } from "react";
import {
  getInitials,
  getAvatarColor,
  formatFileSize,
  formatMessageTime,
  formatDateLabel,
  extractLinks,
} from "../utils/chatHelpers";

export default function ConversationInfoPanel({
  selectedUser,
  isOnline,
  messages,
  onClose,
  onDeleteConversation,
}) {
  const [activeTab, setActiveTab] = useState("media");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [previewMedia, setPreviewMedia] = useState(null);

  const mediaItems = useMemo(
    () =>
      messages
        .filter((m) => m.attachment?.kind === "media")
        .map((m) => ({
          id: m._id,
          ...m.attachment,
          createdAt: m.createdAt,
        })),
    [messages]
  );

  const fileItems = useMemo(
    () =>
      messages
        .filter((m) => m.attachment?.kind === "file")
        .map((m) => ({
          id: m._id,
          ...m.attachment,
          createdAt: m.createdAt,
        })),
    [messages]
  );

  const linkItems = useMemo(() => {
    const items = [];
    messages.forEach((m) => {
      const urls = extractLinks(m.text);
      urls.forEach((url, idx) => {
        items.push({
          id: `${m._id}-${idx}`,
          url,
          createdAt: m.createdAt,
        });
      });
    });
    return items;
  }, [messages]);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    await onDeleteConversation();
    setDeleting(false);
    setConfirmDelete(false);
  };

  return (
    <>
      <div className="w-full md:w-[320px] h-full min-h-0 border-l-0 md:border-l border-gray-200 bg-white flex flex-col shrink-0">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">
            Conversation Info
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
            title="Close info"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* User Profile Summary */}
        <div className="px-5 py-5 border-b border-gray-100 flex flex-col items-center text-center">
          <div className="relative mb-3">
            <div
              className={`w-16 h-16 rounded-full ${getAvatarColor(
                selectedUser._id
              )} flex items-center justify-center`}
            >
              <span className="text-lg font-bold text-gray-800">
                {getInitials(selectedUser.name)}
              </span>
            </div>
            <div
              className={`absolute bottom-0.5 left-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                isOnline ? "bg-green-500" : "bg-gray-300"
              }`}
            ></div>
          </div>
          <h4 className="text-base font-bold text-gray-900">
            {selectedUser.name}
          </h4>
          {selectedUser.email && (
            <p className="text-xs text-gray-400 mt-0.5">{selectedUser.email}</p>
          )}
          <span
            className={`mt-1.5 text-xs font-medium ${
              isOnline ? "text-green-500" : "text-gray-400"
            }`}
          >
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>

        {/* Shared Tabs */}
        <div className="px-4 pt-3 border-b border-gray-200 flex gap-1">
          {[
            { id: "media", label: "Media", count: mediaItems.length },
            { id: "files", label: "Files", count: fileItems.length },
            { id: "links", label: "Links", count: linkItems.length },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? "border-[#c8e64a] text-gray-900"
                  : "border-transparent text-gray-400 hover:text-gray-600"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === "media" &&
            (mediaItems.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">
                No shared photos or videos yet.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {mediaItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPreviewMedia(item)}
                    className="aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200 hover:opacity-90 transition cursor-pointer"
                    title={item.name}
                  >
                    {item.mimeType?.startsWith("video/") ? (
                      <video
                        src={item.url}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            ))}

          {activeTab === "files" &&
            (fileItems.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">
                No shared files yet.
              </p>
            ) : (
              <div className="space-y-2">
                {fileItems.map((file) => (
                  <a
                    key={file.id}
                    href={file.url}
                    download={file.name}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#f4fad9] flex items-center justify-center text-gray-700 shrink-0">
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
                          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-800 truncate">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {formatFileSize(file.size)} •{" "}
                        {formatDateLabel(file.createdAt)}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            ))}

          {activeTab === "links" &&
            (linkItems.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">
                No shared links yet.
              </p>
            ) : (
              <div className="space-y-2">
                {linkItems.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition"
                  >
                    <p className="text-xs font-medium text-blue-600 break-all underline">
                      {link.url}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {formatDateLabel(link.createdAt)} at{" "}
                      {formatMessageTime(link.createdAt)}
                    </p>
                  </a>
                ))}
              </div>
            ))}
        </div>

        {/* Delete Conversation */}
        <div className="p-4 border-t border-gray-200">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={messages.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center justify-center gap-2 transition disabled:opacity-40 cursor-pointer"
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
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Delete all conversation
            </button>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-2.5">
              <p className="text-xs text-red-700 font-medium">
                Delete all messages with {selectedUser.name}?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                  className="flex-1 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Media Lightbox Preview */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPreviewMedia(null)}
        >
          <div
            className="max-w-3xl max-h-[85vh] bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-gray-700 truncate">
                {previewMedia.name}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={previewMedia.url}
                  download={previewMedia.name}
                  className="text-xs font-semibold text-[#5a6d1a] hover:underline"
                >
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewMedia(null)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="p-2 bg-black flex items-center justify-center">
              {previewMedia.mimeType?.startsWith("video/") ? (
                <video
                  src={previewMedia.url}
                  controls
                  className="max-h-[75vh] max-w-full"
                />
              ) : (
                <img
                  src={previewMedia.url}
                  alt={previewMedia.name}
                  className="max-h-[75vh] max-w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
