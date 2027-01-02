import { Request, Response } from "express";
import { z } from "zod";

import {
  searchRepositories,
  getRepositoryDetails,
  getRepositoryCommits,
  getRepositoryContributors,
  GitHubApiError,
  getRepositoryLanguages,
  getRepositoryCommitActivity,
  getRepositoryIssueAnalytics,
  getRepositoryPullRequestAnalytics,
  getRepositoryHealthScore,
  getRepositoryRiskAnalysis,
} from "../services/github.service";

// Search validation
const searchSchema = z.object({
  q: z.string().trim().min(1, "Search query is required"),
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(30).default(10),
});

// Repository parameter validation
const repositorySchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
});

// Pagination validation
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(10),
});

// Centralized GitHub API error handling
const handleGitHubError = (
  error: unknown,
  res: Response
): void => {
  if (error instanceof GitHubApiError) {
    console.error("GitHub API Error:", {
      message: error.message,
      status: error.status,
    });

    const message =
      error.status === 404
        ? "Repository not found"
        : error.status === 403
          ? "GitHub API rate limit may have been exceeded"
          : "GitHub API request failed";

    res.status(error.status).json({
      success: false,
      message,
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
        status: error.status,
      }),
    });

    return;
  }

  console.error("Unexpected API Error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// Search repositories
export const searchRepositoryController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = searchSchema.safeParse(req.query);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid search parameters",
      errors: validation.error.issues,
    });
    return;
  }

  try {
    const { q, page, per_page } = validation.data;
    const data = await searchRepositories(q, page, per_page);

    res.status(200).json({
      success: true,
      message: "Repositories fetched successfully",
      data,
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
};

// Get repository details
export const repositoryDetailsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = repositorySchema.safeParse(req.params);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid repository parameters",
    });
    return;
  }

  try {
    const { owner, repo } = validation.data;
    const data = await getRepositoryDetails(owner, repo);

    res.status(200).json({
      success: true,
      message: "Repository details fetched successfully",
      data,
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
};

// Get repository commits
export const repositoryCommitsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const paramsValidation = repositorySchema.safeParse(req.params);
  const queryValidation = paginationSchema.safeParse(req.query);

  if (!paramsValidation.success || !queryValidation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid repository or pagination parameters",
    });
    return;
  }

  try {
    const { owner, repo } = paramsValidation.data;
    const { page, per_page } = queryValidation.data;

    const data = await getRepositoryCommits(
      owner,
      repo,
      page,
      per_page
    );

    res.status(200).json({
      success: true,
      message: "Repository commits fetched successfully",
      pagination: {
        page,
        per_page,
        returned: Array.isArray(data) ? data.length : 0,
      },
      data,
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
};

// Get repository contributors
export const repositoryContributorsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const paramsValidation = repositorySchema.safeParse(req.params);
  const queryValidation = paginationSchema.safeParse(req.query);

  if (!paramsValidation.success || !queryValidation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid repository or pagination parameters",
    });
    return;
  }

  try {
    const { owner, repo } = paramsValidation.data;
    const { page, per_page } = queryValidation.data;

    const data = await getRepositoryContributors(
      owner,
      repo,
      page,
      per_page
    );

    res.status(200).json({
      success: true,
      message: "Repository contributors fetched successfully",
      pagination: {
        page,
        per_page,
        returned: Array.isArray(data) ? data.length : 0,
      },
      data,
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
};

// Get repository programming languages
export const repositoryLanguagesController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = repositorySchema.safeParse(req.params);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid repository parameters",
    });
    return;
  }

  try {
    const { owner, repo } = validation.data;
    const data = await getRepositoryLanguages(owner, repo);

    const totalBytes = Object.values(
      data as Record<string, number>
    ).reduce((total, bytes) => total + bytes, 0);

    const languages = Object.entries(
      data as Record<string, number>
    ).map(([language, bytes]) => ({
      language,
      bytes,
      percentage:
        totalBytes > 0
          ? Number(((bytes / totalBytes) * 100).toFixed(2))
          : 0,
    }));

    res.status(200).json({
      success: true,
      message: "Repository languages fetched successfully",
      totalBytes,
      data: languages,
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
};

// Get weekly commit activity
export const repositoryCommitActivityController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = repositorySchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid repository owner or name",
      });
    }

    const { owner, repo } = validation.data;
    const result = await getRepositoryCommitActivity(owner, repo);

    if (!Array.isArray(result)) {
      return res.status(202).json({
        success: false,
        message: result.message,
        data: [],
      });
    }

    const totalCommits = result.reduce(
      (sum: number, week: { total: number }) => sum + week.total,
      0
    );

    const weeksTracked = result.length;

    const averageWeeklyCommits =
      weeksTracked > 0
        ? Number((totalCommits / weeksTracked).toFixed(2))
        : 0;

    return res.status(200).json({
      success: true,
      message: "Repository commit activity fetched successfully",
      totalCommits,
      weeksTracked,
      averageWeeklyCommits,
      data: result,
    });
  } catch (error) {
    console.error("COMMIT ACTIVITY ERROR:", error);
    return handleGitHubError(error, res);
  }
};

// Get issue analytics
export const repositoryIssueAnalyticsController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = repositorySchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid repository owner or name",
      });
    }

    const { owner, repo } = validation.data;

    console.log(`Fetching issue analytics for ${owner}/${repo}`);

    const analytics = await getRepositoryIssueAnalytics(owner, repo);

    console.log("Issue analytics fetched:", analytics);

    return res.status(200).json({
      success: true,
      message: "Repository issue analytics fetched successfully",
      data: analytics,
    });
  } catch (error) {
    console.error("ISSUE ANALYTICS ERROR:", error);
    return handleGitHubError(error, res);
  }
};
// Get pull request analytics
export const repositoryPullRequestAnalyticsController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = repositorySchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid repository owner or name",
      });
    }

    const { owner, repo } = validation.data;

    const analytics = await getRepositoryPullRequestAnalytics(
      owner,
      repo
    );

    return res.status(200).json({
      success: true,
      message: "Repository pull request analytics fetched successfully",
      data: analytics,
    });
  } catch (error) {
    console.error("PULL REQUEST ANALYTICS ERROR:", error);
    return handleGitHubError(error, res);
  }
};
// Get repository health score
export const repositoryHealthScoreController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = repositorySchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid repository owner or name",
      });
    }

    const { owner, repo } = validation.data;

    const healthScore = await getRepositoryHealthScore(
      owner,
      repo
    );

    return res.status(200).json({
      success: true,
      message: "Repository health score calculated successfully",
      data: healthScore,
    });
  } catch (error) {
    console.error("REPOSITORY HEALTH SCORE ERROR:", error);
    return handleGitHubError(error, res);
  }
};

// Get repository bus-factor and maintenance risk analysis
export const repositoryRiskAnalysisController = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = repositorySchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid repository owner or name",
      });
    }

    const { owner, repo } = validation.data;
    const risk = await getRepositoryRiskAnalysis(owner, repo);

    return res.status(200).json({
      success: true,
      message: "Repository risk analysis calculated successfully",
      data: risk,
    });
  } catch (error) {
    console.error("REPOSITORY RISK ANALYSIS ERROR:", error);
    return handleGitHubError(error, res);
  }
};