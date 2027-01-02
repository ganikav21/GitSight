import { Router } from "express";

import {
  searchRepositoryController,
  repositoryDetailsController,
  repositoryCommitsController,
  repositoryContributorsController,
  repositoryLanguagesController,
  repositoryCommitActivityController,
  repositoryIssueAnalyticsController,
  repositoryPullRequestAnalyticsController,
  repositoryHealthScoreController,
  repositoryRiskAnalysisController,
} from "../controllers/repository.controller";

const router = Router();

router.get("/search", searchRepositoryController);

router.get(
  "/:owner/:repo",
  repositoryDetailsController
);

router.get(
  "/:owner/:repo/commits",
  repositoryCommitsController
);

router.get(
  "/:owner/:repo/contributors",
  repositoryContributorsController
);
router.get(
  "/:owner/:repo/languages",
  repositoryLanguagesController
);
router.get(
  "/:owner/:repo/commit-activity",
  repositoryCommitActivityController
);
router.get(
  "/:owner/:repo/issues/analytics",
  repositoryIssueAnalyticsController
);
router.get(
  "/:owner/:repo/pulls/analytics",
  repositoryPullRequestAnalyticsController
);
router.get(
  "/:owner/:repo/health",
  repositoryHealthScoreController
);
router.get(
  "/:owner/:repo/risk",
  repositoryRiskAnalysisController
);

export default router;