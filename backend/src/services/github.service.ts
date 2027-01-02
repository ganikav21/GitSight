const GITHUB_API = "https://api.github.com";

// ======================================================
// GITHUB CONFIGURATION
// ======================================================

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "User-Agent": "GitSight-2.0",
};

// ======================================================
// CACHE CONFIGURATION
// ======================================================

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const githubCache = new Map<string, CacheEntry>();

let cacheHits = 0;
let cacheMisses = 0;

// Remove expired cache entries
function removeExpiredCache() {
  const now = Date.now();

  for (const [key, entry] of githubCache.entries()) {
    if (now >= entry.expiresAt) {
      githubCache.delete(key);
    }
  }
}

// Cache statistics
export const getGitHubCacheStats = () => {
  removeExpiredCache();

  return {
    totalEntries: githubCache.size,
    cacheHits,
    cacheMisses,
    hitRate:
      cacheHits + cacheMisses > 0
        ? Number(
            (
              (cacheHits / (cacheHits + cacheMisses)) *
              100
            ).toFixed(2)
          )
        : 0,
    ttlMinutes: CACHE_TTL / 60000,
  };
};

// Clear all cached data
export const clearGitHubCache = () => {
  const previousEntries = githubCache.size;

  githubCache.clear();

  return {
    success: true,
    clearedEntries: previousEntries,
  };
};

// ======================================================
// GITHUB API ERROR
// ======================================================

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

// ======================================================
// CENTRALIZED CACHED GITHUB REQUEST
// ======================================================

interface GitHubResponse<T> {
  status: number;
  ok: boolean;
  data: T | null;
}

const requestGitHub = async <T>(
  url: string,
  options: RequestInit = {}
): Promise<GitHubResponse<T>> => {
  const method = options.method ?? "GET";

  const cacheKey = `${method}:${url}:${options.body ?? ""}`;

  // Only cache GET requests
  if (method === "GET") {
    const cachedEntry = githubCache.get(cacheKey);

    if (cachedEntry) {
      if (Date.now() < cachedEntry.expiresAt) {
        cacheHits++;

        return {
          status: 200,
          ok: true,
          data: cachedEntry.data as T,
        };
      }

      githubCache.delete(cacheKey);
    }
  }

  cacheMisses++;

  const authHeader: Record<string, string> = {};
  const hasExplicitAuth =
    options.headers !== undefined &&
    new Headers(options.headers).has("authorization");
  if (!hasExplicitAuth && process.env.GITHUB_TOKEN) {
    authHeader.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      signal: options.signal ?? AbortSignal.timeout(15_000),
      headers: {
        ...githubHeaders,
        ...authHeader,
        ...options.headers,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new GitHubApiError("GitHub API request timed out", 504);
    }
    throw error;
  }

  // GitHub may still be calculating repository statistics
  if (response.status === 202) {
    return {
      status: 202,
      ok: true,
      data: null,
    };
  }

  // No content returned
  if (response.status === 204) {
    return {
      status: 204,
      ok: true,
      data: null,
    };
  }

  let data: any;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  // Do not cache failed requests
  if (!response.ok) {
    return {
      status: response.status,
      ok: false,
      data,
    };
  }

  // Cache successful GET responses.
  // GraphQL errors must not be cached.
  const hasGraphQLErrors =
    data !== null &&
    typeof data === "object" &&
    "errors" in data;

  if (
    method === "GET" &&
    response.status === 200 &&
    !hasGraphQLErrors
  ) {
    githubCache.set(cacheKey, {
      data,
      expiresAt: Date.now() + CACHE_TTL,
    });
  }

  return {
    status: response.status,
    ok: true,
    data: data as T,
  };
};

// ======================================================
// SEARCH REPOSITORIES
// ======================================================

export const searchRepositories = async (
  query: string,
  page: number,
  perPage: number
) => {
  const url = new URL(`${GITHUB_API}/search/repositories`);

  url.searchParams.set("q", query);
  url.searchParams.set("sort", "stars");
  url.searchParams.set("order", "desc");
  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(perPage));

  const response = await requestGitHub<any>(
    url.toString()
  );

  if (!response.ok) {
    throw new GitHubApiError(
      "GitHub repository search failed",
      response.status
    );
  }

  return response.data;
};

// ======================================================
// REPOSITORY DETAILS
// ======================================================

export const getRepositoryDetails = async (
  owner: string,
  repo: string
) => {
  const url =
    `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  const response = await requestGitHub<any>(url);

  if (!response.ok) {
    throw new GitHubApiError(
      "Failed to fetch repository details",
      response.status
    );
  }

  return response.data;
};

// ======================================================
// REPOSITORY COMMITS
// ======================================================

export const getRepositoryCommits = async (
  owner: string,
  repo: string,
  page: number,
  perPage: number
) => {
  const url = new URL(
    `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits`
  );

  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(perPage));

  const response = await requestGitHub<any>(
    url.toString()
  );

  if (!response.ok) {
    throw new GitHubApiError(
      "Failed to fetch repository commits",
      response.status
    );
  }

  return response.data;
};

// ======================================================
// REPOSITORY CONTRIBUTORS
// ======================================================

export const getRepositoryContributors = async (
  owner: string,
  repo: string,
  page: number,
  perPage: number
) => {
  const url = new URL(
    `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contributors`
  );

  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(perPage));

  const response = await requestGitHub<any>(
    url.toString()
  );

  if (!response.ok) {
    throw new GitHubApiError(
      "Failed to fetch repository contributors",
      response.status
    );
  }

  return response.data;
};

// ======================================================
// REPOSITORY LANGUAGES
// ======================================================

export const getRepositoryLanguages = async (
  owner: string,
  repo: string
) => {
  const url =
    `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`;

  const response = await requestGitHub<any>(url);

  if (!response.ok) {
    throw new GitHubApiError(
      "Failed to fetch repository languages",
      response.status
    );
  }

  return response.data;
};

// ======================================================
// WEEKLY COMMIT ACTIVITY
// ======================================================

export const getRepositoryCommitActivity = async (
  owner: string,
  repo: string
) => {
  const url =
    `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/stats/commit_activity`;

  const response = await requestGitHub<any>(url);

  if (response.status === 202) {
    return {
      status: "processing",
      message:
        "GitHub is calculating commit activity. Try again shortly.",
      data: [],
    };
  }

  if (response.status === 204) {
    return [];
  }

  if (!response.ok) {
    throw new GitHubApiError(
      "Failed to fetch repository commit activity",
      response.status
    );
  }

  return response.data;
};

// ======================================================
// ISSUE ANALYTICS - GRAPHQL
// ======================================================

export const getRepositoryIssueAnalytics = async (
  owner: string,
  repo: string
) => {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    throw new GitHubApiError(
      "GITHUB_TOKEN is missing from environment variables",
      500
    );
  }

  const query = `
    query RepositoryIssueAnalytics($owner: String!, $repo: String!) {
      repository(owner: $owner, name: $repo) {
        openIssues: issues(states: OPEN) {
          totalCount
        }
        closedIssues: issues(states: CLOSED) {
          totalCount
        }
      }
    }
  `;

  const response = await requestGitHub<any>(
    `${GITHUB_API}/graphql`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables: {
          owner,
          repo,
        },
      }),
    }
  );

  const result = response.data;

  if (!response.ok || result?.errors) {
    console.error(
      "GitHub GraphQL Error:",
      result?.errors ?? result
    );

    throw new GitHubApiError(
      result?.errors?.[0]?.message ??
        "GitHub GraphQL request failed",
      response.status || 500
    );
  }

  if (!result?.data?.repository) {
    throw new GitHubApiError(
      "Repository not found",
      404
    );
  }

  const openIssues =
    result.data.repository.openIssues.totalCount;

  const closedIssues =
    result.data.repository.closedIssues.totalCount;

  const totalIssues = openIssues + closedIssues;

  const openPercentage =
    totalIssues > 0
      ? Number(
          ((openIssues / totalIssues) * 100).toFixed(2)
        )
      : 0;

  const closedPercentage =
    totalIssues > 0
      ? Number(
          ((closedIssues / totalIssues) * 100).toFixed(2)
        )
      : 0;

  return {
    totalIssues,
    openIssues,
    closedIssues,
    openPercentage,
    closedPercentage,
  };
};

// ======================================================
// PULL REQUEST ANALYTICS - GRAPHQL
// ======================================================

export const getRepositoryPullRequestAnalytics = async (
  owner: string,
  repo: string
) => {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    throw new GitHubApiError(
      "GITHUB_TOKEN is missing from environment variables",
      500
    );
  }

  const query = `
    query RepositoryPullRequestAnalytics(
      $owner: String!,
      $repo: String!
    ) {
      repository(owner: $owner, name: $repo) {
        openPullRequests: pullRequests(states: OPEN) {
          totalCount
        }

        closedPullRequests: pullRequests(states: CLOSED) {
          totalCount
        }

        mergedPullRequests: pullRequests(states: MERGED) {
          totalCount
        }
      }
    }
  `;

  const response = await requestGitHub<any>(
    `${GITHUB_API}/graphql`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables: {
          owner,
          repo,
        },
      }),
    }
  );

  const result = response.data;

  if (!response.ok || result?.errors) {
    console.error(
      "GitHub Pull Request GraphQL Error:",
      result?.errors ?? result
    );

    throw new GitHubApiError(
      result?.errors?.[0]?.message ??
        "GitHub Pull Request GraphQL request failed",
      response.status || 500
    );
  }

  if (!result?.data?.repository) {
    throw new GitHubApiError(
      "Repository not found",
      404
    );
  }

  const openPullRequests =
    result.data.repository.openPullRequests.totalCount;

  const closedPullRequests =
    result.data.repository.closedPullRequests.totalCount;

  const mergedPullRequests =
    result.data.repository.mergedPullRequests.totalCount;

  const totalPullRequests =
    openPullRequests +
    closedPullRequests +
    mergedPullRequests;

  const completedPullRequests =
    closedPullRequests + mergedPullRequests;

  const mergePercentage =
    totalPullRequests > 0
      ? Number(
          (
            (mergedPullRequests / totalPullRequests) *
            100
          ).toFixed(2)
        )
      : 0;

  const openPercentage =
    totalPullRequests > 0
      ? Number(
          (
            (openPullRequests / totalPullRequests) *
            100
          ).toFixed(2)
        )
      : 0;

  const closedPercentage =
    totalPullRequests > 0
      ? Number(
          (
            (completedPullRequests / totalPullRequests) *
            100
          ).toFixed(2)
        )
      : 0;

  return {
    totalPullRequests,
    openPullRequests,
    closedPullRequests,
    mergedPullRequests,
    mergePercentage,
    openPercentage,
    closedPercentage,
  };
};

// ======================================================
// REPOSITORY HEALTH SCORE
// ======================================================

export const getRepositoryHealthScore = async (
  owner: string,
  repo: string
) => {
  const [
    commitActivity,
    issueAnalytics,
    pullRequestAnalytics,
    contributors,
  ] = await Promise.all([
    getRepositoryCommitActivity(owner, repo),
    getRepositoryIssueAnalytics(owner, repo),
    getRepositoryPullRequestAnalytics(owner, repo),
    getRepositoryContributors(owner, repo, 1, 100),
  ]);

  // 1. Commit activity score (30 points)

  const weeklyData = Array.isArray(commitActivity)
    ? commitActivity
    : [];

  const totalCommits = weeklyData.reduce(
    (sum: number, week: { total: number }) =>
      sum + week.total,
    0
  );

  const weeksTracked = weeklyData.length;

  const averageWeeklyCommits =
    weeksTracked > 0
      ? totalCommits / weeksTracked
      : 0;

  const commitActivityScore = Math.min(
    (averageWeeklyCommits / 20) * 30,
    30
  );

  // 2. Issue resolution score (25 points)

  const issueResolutionScore =
    (issueAnalytics.closedPercentage / 100) * 25;

  // 3. Pull request merge score (25 points)

  const pullRequestMergeScore =
    (pullRequestAnalytics.mergePercentage / 100) * 25;

  // 4. Contributor activity score (20 points)

  const contributorCount = Array.isArray(contributors)
    ? contributors.length
    : 0;

  const contributorActivityScore = Math.min(
    (contributorCount / 20) * 20,
    20
  );

  // Overall health score

  const healthScore = Math.round(
    commitActivityScore +
      issueResolutionScore +
      pullRequestMergeScore +
      contributorActivityScore
  );

  let healthStatus: string;

  if (healthScore >= 80) {
    healthStatus = "Excellent";
  } else if (healthScore >= 60) {
    healthStatus = "Good";
  } else if (healthScore >= 40) {
    healthStatus = "Moderate";
  } else {
    healthStatus = "Needs Improvement";
  }

  return {
    repository: `${owner}/${repo}`,

    healthScore,
    healthStatus,

    breakdown: {
      commitActivity: {
        score: Number(commitActivityScore.toFixed(2)),
        maximum: 30,
        averageWeeklyCommits: Number(
          averageWeeklyCommits.toFixed(2)
        ),
      },

      issueResolution: {
        score: Number(issueResolutionScore.toFixed(2)),
        maximum: 25,
        closedPercentage: issueAnalytics.closedPercentage,
      },

      pullRequestMerge: {
        score: Number(pullRequestMergeScore.toFixed(2)),
        maximum: 25,
        mergePercentage:
          pullRequestAnalytics.mergePercentage,
      },

      contributorActivity: {
        score: Number(contributorActivityScore.toFixed(2)),
        maximum: 20,
        contributorsFetched: contributorCount,
      },
    },
  };
};