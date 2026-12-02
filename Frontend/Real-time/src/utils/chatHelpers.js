const AVATAR_COLORS = [
  "bg-yellow-400",
  "bg-purple-300",
  "bg-blue-200",
  "bg-green-300",
  "bg-pink-300",
  "bg-orange-200",
];

const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi;

/**
 * Return up to 2 uppercase initials for a user's display name.
 */
export function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Pick a consistent pastel avatar background class based on user ID or name.
 */
export function getAvatarColor(seed = "") {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

/**
 * Format timestamp as 24-hour HH:mm for message bubbles.
 */
export function formatMessageTime(isoDate) {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Format timestamp for sidebar conversation previews.
 */
export function formatSidebarTime(isoDate) {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return formatMessageTime(isoDate);
  }
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: "short" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

/**
 * Format a date separator label (TODAY, YESTERDAY, or full date).
 */
export function formatDateLabel(isoDate) {
  if (!isoDate) return "TODAY";
  const date = new Date(isoDate);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return "TODAY";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "YESTERDAY";

  return date
    .toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })
    .toUpperCase();
}

/**
 * Format byte count into human-readable file size.
 */
export function formatFileSize(bytes = 0) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Extract clean HTTP/HTTPS URLs from a message string.
 */
export function extractLinks(text = "") {
  if (!text) return [];
  const matches = text.match(URL_REGEX) || [];
  return matches.map((url) => url.replace(/[.,!?;:)]+$/, ""));
}

/**
 * Build a concise sidebar preview string for text or attachment messages.
 */
export function getMessagePreview(msg, currentUserId) {
  const prefix = msg.sender === currentUserId ? "You: " : "";
  if (msg.text) return `${prefix}${msg.text}`;
  if (msg.attachment) {
    let label = `Sent a file: ${msg.attachment.name}`;
    if (msg.attachment.kind === "media") {
      label = msg.attachment.mimeType?.startsWith("video/")
        ? "Sent a video"
        : "Sent a photo";
    }
    return `${prefix}${label}`;
  }
  return "";
}
