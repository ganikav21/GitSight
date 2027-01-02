import prisma from "../config/prisma";
import { GitHubApiError } from "./github.service";

const GITHUB_API = "https://api.github.com";

const getGitHubHeaders = () => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "GitSight-2.0",
  ...(process.env.GITHUB_TOKEN && {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  }),
});

async function fetchGitHub<T>(
  endpoint: string,
  emptyOnNoContent?: T,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${GITHUB_API}${endpoint}`, {
      headers: getGitHubHeaders(),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new GitHubApiError("GitHub API request timed out", 504);
    }
    throw error;
  }

  if (response.status === 204 && emptyOnNoContent !== undefined) {
    return emptyOnNoContent;
  }

  if (!response.ok) {
    throw new GitHubApiError(
      `GitHub API error: ${response.status} ${response.statusText}`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
}

interface GitHubRepository {
  full_name: string;
  owner: {
    login: string;
  };
  name: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
}

interface GitHubContributor {
  login: string;
  contributions: number;
}

export async function captureRepositorySnapshot(
  owner: string,
  repo: string,
) {
  const [repository, contributors] = await Promise.all([
    fetchGitHub<GitHubRepository>(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    ),

    fetchGitHub<GitHubContributor[]>(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contributors?per_page=100`,
      [],
    ),
  ]);

  const snapshot = await prisma.repositorySnapshot.create({
    data: {
      owner: repository.owner.login,
      name: repository.name,
      fullName: repository.full_name,
      stars: repository.stargazers_count,
      forks: repository.forks_count,
      contributors: Array.isArray(contributors) ? contributors.length : 0,
      openIssues: repository.open_issues_count,
    },
  });

  return snapshot;
}

export async function getRepositoryGrowth(
  owner: string,
  repo: string,
) {
  const fullName = `${owner}/${repo}`;
  const normalizedTarget = fullName.toLowerCase();

  const allSnapshots = await prisma.repositorySnapshot.findMany({
    orderBy: {
      capturedAt: "asc",
    },
  });

  const snapshots = allSnapshots.filter(
    (s) => s.fullName.toLowerCase() === normalizedTarget,
  );

  if (snapshots.length === 0) {
    return {
      repository: fullName,
      totalSnapshots: 0,
      message: "No growth data available. Capture your first snapshot.",
      snapshots: [],
      growth: null,
    };
  }

  const first = snapshots[0];
  const latest = snapshots[snapshots.length - 1];

  return {
    repository: latest.fullName,
    totalSnapshots: snapshots.length,
    snapshots,
    growth: {
      stars: latest.stars - first.stars,
      forks: latest.forks - first.forks,
      contributors: latest.contributors - first.contributors,
      openIssues: latest.openIssues - first.openIssues,
    },
  };
}