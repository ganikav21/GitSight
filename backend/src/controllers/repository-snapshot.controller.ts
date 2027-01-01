import { Request, Response } from "express";
import {
  captureRepositorySnapshot,
  getRepositoryGrowth,
} from "../services/repository-snapshot.service";

export async function captureSnapshotController(
  req: Request,
  res: Response,
) {
  try {
    const owner = String(req.params.owner);
    const repo = String(req.params.repo);

    const snapshot = await captureRepositorySnapshot(owner, repo);

    res.status(201).json({
      success: true,
      message: "Repository snapshot captured successfully",
      data: snapshot,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to capture repository snapshot",
    });
  }
}

export async function repositoryGrowthController(
  req: Request,
  res: Response,
) {
  try {
    const owner = String(req.params.owner);
    const repo = String(req.params.repo);

    const growth = await getRepositoryGrowth(owner, repo);

    res.status(200).json({
      success: true,
      message: "Repository growth retrieved successfully",
      data: growth,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve repository growth",
    });
  }
}