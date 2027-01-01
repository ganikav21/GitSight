import { Request, Response } from "express";
import {
  getGitHubCacheStats,
  clearGitHubCache,
} from "../services/github.service";

export const getCacheStatsController = (
  req: Request,
  res: Response,
) => {
  res.json({
    success: true,
    data: getGitHubCacheStats(),
  });
};

export const clearCacheController = (
  req: Request,
  res: Response,
) => {
  clearGitHubCache();

  res.json({
    success: true,
    message: "GitHub API cache cleared successfully.",
    data: getGitHubCacheStats(),
  });
};