export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://real-time-chat-application-2-axy2.onrender.com"
).replace(/\/+$/, "");

export const AUTH_API_URL = `${API_BASE_URL}/api/auth`;
