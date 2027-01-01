import { Router } from "express";

import {
  captureSnapshotController,
  repositoryGrowthController,
} from "../controllers/repository-snapshot.controller";

const router = Router();

router.post("/:owner/:repo/snapshot", captureSnapshotController);

router.get("/:owner/:repo/growth", repositoryGrowthController);

export default router;