import { useState, useEffect } from "react";
import { getInitials, getAvatarColor } from "../utils/chatHelpers";
import { API_BASE_URL } from "../config";

const API_BASE = API_BASE_URL;

export default function AddFriendModal({
  isOpen,
  token,
  onlineUserIds,
  onClose,
  onFriendAdded,
}) {
  const [query, setQuery] = useState("");
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [customName, setCustomName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !token) return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      if (cancelled) return;
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${API_BASE}/api/users/available?q=${encodeURIComponent(query)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();
        if (!cancelled) {
          if (res.ok) {
            setAvailableUsers(data);
          } else {
            setError(data.message || "Failed to load users");
          }
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, token, query]);

  if (!isOpen) return null;

  const handleSelectCandidate = (candidate) => {
    setSelectedCandidate(candidate);
    setCustomName(candidate.customName || candidate.name);
    setError("");
  };

  const handleAddFriend = async (e) => {
    e.preventDefault();
    if (!selectedCandidate && !query.includes("@")) {
      setError("Please select a user from the list or enter their email.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = selectedCandidate
        ? {
            friendId: selectedCandidate._id,
            customName: customName.trim() || selectedCandidate.name,
          }
        : {
            email: query.trim(),
            customName: customName.trim(),
          };

      const res = await fetch(`${API_BASE}/api/users/friends`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not add friend");
      }

      onFriendAdded(data);
      setQuery("");
      setSelectedCandidate(null);
      setCustomName("");
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#c8e64a] flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3.5 h-3.5 text-gray-900"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <h2 className="text-base font-bold text-gray-900">
              Add Friend to Chat
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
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

        {/* Form Body */}
        <form onSubmit={handleAddFriend} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl p-3">
              {error}
            </div>
          )}

          {/* Search input */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Find friend by name or email
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedCandidate(null);
              }}
              placeholder="Type a name or email..."
              className="w-full px-4 py-2.5 bg-gray-100 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c8e64a]"
            />
          </div>

          {/* Registered users list */}
          <div className="max-h-52 overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100">
            {loading ? (
              <div className="p-4 text-center text-xs text-gray-400">
                Searching users...
              </div>
            ) : availableUsers.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-400">
                No matching registered users found.
              </div>
            ) : (
              availableUsers.map((u) => {
                const isSelected = selectedCandidate?._id === u._id;
                const isOnline = onlineUserIds.has(u._id) || u.online;
                return (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => handleSelectCandidate(u)}
                    className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition cursor-pointer ${
                      isSelected ? "bg-[#f4fad9]" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div
                        className={`w-9 h-9 rounded-full ${getAvatarColor(
                          u._id
                        )} flex items-center justify-center`}
                      >
                        <span className="text-xs font-semibold text-gray-800">
                          {getInitials(u.name)}
                        </span>
                      </div>
                      <div
                        className={`absolute bottom-0 left-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                          isOnline ? "bg-green-500" : "bg-gray-300"
                        }`}
                      ></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {u.name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {u.email}
                      </p>
                    </div>
                    {u.isFriend && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        Friend
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Custom Friend Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Friend Name (Nickname)
            </label>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Enter display name for this friend..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#c8e64a] focus:border-transparent"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-semibold bg-[#c8e64a] hover:bg-[#b8d63a] text-gray-900 rounded-xl transition disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Adding..." : "Add & Message"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
