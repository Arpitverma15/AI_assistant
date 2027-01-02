const DEV_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:4173",
];

function getAllowedOrigins() {
  const configured = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  if (process.env.NODE_ENV === "production") {
    return configured;
  }
  return [...new Set([...configured, ...DEV_ORIGINS])];
}

export const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser requests (health checks, curl, server-to-server)
    if (!origin) return callback(null, true);

    const normalized = origin.replace(/\/+$/, "");
    if (getAllowedOrigins().includes(normalized)) {
      return callback(null, true);
    }

    const err = new Error("Origin not allowed by CORS.");
    err.status = 403;
    return callback(err);
  },
  credentials: true,
};
