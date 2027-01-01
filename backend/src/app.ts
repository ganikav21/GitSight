import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import healthRoutes from "./routes/health.routes";
import repositoryRoutes from "./routes/repository.routes";
import repositorySnapshotRoutes from "./routes/repository-snapshot.routes";
import cacheRoutes from "./routes/cache.routes";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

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