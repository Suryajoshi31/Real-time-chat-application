const getAllowedOrigins = () =>
  (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const isOriginAllowed = (origin) => {
  const allowedOrigins = getAllowedOrigins();
  if (!origin || allowedOrigins.length === 0) return true;

  const normalized = origin.replace(/\/+$/, "");
  return (
    allowedOrigins.includes(normalized) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized)
  );
};

module.exports = { getAllowedOrigins, isOriginAllowed };
