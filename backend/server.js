import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import aiRoutes from "./routes/aiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { initDatabase } from "./db/database.js";

dotenv.config();
initDatabase();

console.log("🚀 Initializing Backend...");

const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

/* ================= HEALTH CHECK ================= */
app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "Backend is running 🚀"
  });
});

/* ================= AI ROUTES ================= */
app.use("/api/ai", aiRoutes);
app.use("/api/auth", authRoutes);

/* ================= 404 HANDLER ================= */
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found"
  });
});

/* ================= GLOBAL ERROR HANDLER ================= */
app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      status: "error",
      message: "Invalid JSON request body",
    });
  }

  res.status(500).json({
    status: "error",
    message: "Internal Server Error"
  });
});

/* ================= START SERVER ================= */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
