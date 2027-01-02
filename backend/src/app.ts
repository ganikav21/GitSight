import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import healthRoutes from "./routes/health.routes";
import repositoryRoutes from "./routes/repository.routes";
import repositorySnapshotRoutes from "./routes/repository-snapshot.routes";
import cacheRoutes from "./routes/cache.routes";

dotenv.config();

const app = express();

app.disable("x-powered-by");

// Baseline security headers
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean)
  : true;

app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to GitSight 2.0 Backend!",
    status: "Server is running",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/repositories", repositoryRoutes);
app.use("/api/repositories", repositorySnapshotRoutes);
app.use("/api/cache", cacheRoutes);

export default app;