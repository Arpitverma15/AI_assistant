import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import { corsOptions } from "./config/cors.js";
import documentsRoutes from "./routes/documents.js";
import dashboardRoutes from "./routes/dashboard.js";
import authRoutes from "./routes/auth.js";
import quizRoomsRoutes from "./routes/quizRooms.js";
import { auth } from "./middleware/auth.js";
import { aiLimiter } from "./middleware/rateLimit.js";
import { attachQuizRoomsSocket } from "./socket/quizRoomsSocket.js";
import { askStatelessQuestion } from "./controllers/chatController.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not defined in environment variables. Exiting...");
  process.exit(1);
}

if (process.env.NODE_ENV === "production" && !process.env.CLIENT_URL) {
  console.warn("Warning: CLIENT_URL is not set. Cross-origin browser requests will be blocked by CORS.");
}

const app = express();
const PORT = process.env.PORT || 8000;

app.set("trust proxy", 1);
app.use(
  helmet({
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);
app.use(cors(corsOptions));
app.use(express.json({ limit: "5mb" }));

app.use("/api/auth", authRoutes);
app.post("/api/chat", auth, aiLimiter, askStatelessQuestion);
app.use("/api/documents", auth, documentsRoutes);
app.use("/api/dashboard", auth, dashboardRoutes);
app.use("/api/quiz-rooms", auth, quizRoomsRoutes);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.env.NODE_ENV === "production") {
  const frontendBuildPath = path.join(__dirname, "../frontend/dist");
  app.use(express.static(frontendBuildPath));
  
  // Custom middleware to route client SPA requests to index.html
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/socket.io")) {
      return next();
    }
    res.sendFile(path.join(frontendBuildPath, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.json({ message: "RankUp API is running" });
  });
}

app.get("/api/health", (req, res) => {
  const dbState = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({
    status: "ok",
    db: dbState[mongoose.connection.readyState] || "unknown",
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err?.status === 403 && err.message === "Origin not allowed by CORS.") {
    return res.status(403).json({ error: err.message });
  }
  if (err?.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "File size must be under 20MB." });
  }
  if (err?.message === "Only PDF files are allowed") {
    return res.status(400).json({ error: err.message });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }

  console.error("Unhandled server error:", err);
  return res.status(500).json({ error: "Internal server error." });
});

connectDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
  attachQuizRoomsSocket(server);
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Stop the other process or change PORT in .env`);
    } else {
      console.error("Server error:", err.message);
    }
    process.exit(1);
  });
});
