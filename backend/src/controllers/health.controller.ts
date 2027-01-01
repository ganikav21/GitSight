import { Request, Response } from "express";

export const getHealth = (
  req: Request,
  res: Response
): void => {
  res.status(200).json({
    success: true,
    message: "GitSight backend is healthy!",
    timestamp: new Date().toISOString(),
  });
};