import { Request, Response } from "express";
import { z } from "zod";
import {
  captureRepositorySnapshot,
  getRepositoryGrowth,
} from "../services/repository-snapshot.service";
import { GitHubApiError } from "../services/github.service";

const snapshotParamsSchema = z.object({
  owner: z
    .string()
    .regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/, "Invalid GitHub owner name"),
  repo: z
    .string()
    .regex(/^[A-Za-z0-9._-]{1,100}$/, "Invalid GitHub repository name")
    .refine((val) => val !== "." && val !== "..", "Invalid GitHub repository name"),
});

export async function captureSnapshotController(
  req: Request,
  res: Response,
) {
  const validation = snapshotParamsSchema.safeParse(req.params);
  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid repository owner or name",
    });
    return;
  }

  try {
    const { owner, repo } = validation.data;
    const snapshot = await captureRepositorySnapshot(owner, repo);

    res.status(201).json({
      success: true,
      message: "Repository snapshot captured successfully",
      data: snapshot,
    });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
      });
      return;
    }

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
  const validation = snapshotParamsSchema.safeParse(req.params);
  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid repository owner or name",
    });
    return;
  }

  try {
    const { owner, repo } = validation.data;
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