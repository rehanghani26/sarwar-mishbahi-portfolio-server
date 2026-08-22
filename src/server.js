import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cookieParser from "cookie-parser";

// Route imports
import articleRoutes from "./routes/articleRoutes.js";
import fatwaRoutes from "./routes/fatwaRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import publicationRoutes from "./routes/publicationRoutes.js";
import lectureRoutes from "./routes/lectureRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import uploadRoutes from "./routes/uploadsRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import youtubeRoutes from "./routes/youtubeRoutes.js";

import adminUserRoutes from "./routes/admin/adminUserRoutes.js";
import adminCommentRoutes from "./routes/admin/adminCommentRoute.js";
import adminQuestionRoutes from "./routes/admin/adminQuestionRoutes.js";

import "./config/firebaseAdmin.js";
import { getApps } from "firebase-admin/app";

import { swaggerUi, specs } from "./swagger.js";

import useragent from "express-useragent";

dotenv.config();

// solved dns problem in my system
import dns from "node:dns";
if (process.env.NODE_ENV !== "production" && !process.env.RENDER) {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

// Connect to MongoDB
connectDB();

const app = express();

// Standard middlewares
// const allowedOrigins = [
//   "http://127.0.0.1:5500",
//   "http://localhost:5173",
//   process.env.FRONTEND_URL ? process.env.FRONTEND_URL.replace(/\/$/, '') : null,
// ].filter(Boolean);

app.use(
  cors({
    origin: true, // Allow from any source
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
console.log(app);

// API  upload testing
// app.use('/api/upload',uploadRoutes)

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(specs, {
    swaggerOptions: {
      withCredentials: true,
    },
  })
);

console.log("Firebase Apps:", getApps().length);
app.use(useragent.express());

app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/questions", adminQuestionRoutes);
app.use("/api/comments/admin", adminCommentRoutes);

app.use("/api/users", userRoutes);
app.use("/api/comments", commentRoutes);

app.use("/api/articles", articleRoutes);
app.use("/api/fatwas", fatwaRoutes);

app.use("/api/books", publicationRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/lectures", lectureRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/youtube", youtubeRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Islamic Scholar API is active" });
});

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Endpoint not found: ${req.originalUrl}` });
});

// Global Error handler middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server running in ${process.env.NODE_ENV || "development"} mode at http://127.0.0.1:${PORT} `
  );
});
