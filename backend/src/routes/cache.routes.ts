import { Router } from "express";

import {
  getCacheStatsController,
  clearCacheController,
} from "../controllers/cache.controller";

const router = Router();

router.get("/stats", getCacheStatsController);
router.delete("/clear", clearCacheController);

export default router;