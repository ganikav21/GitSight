import prisma from "../config/prisma";

const GITHUB_API = "https://api.github.com";

const getGitHubHeaders = () => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "GitSight-2.0",
  ...(process.env.GITHUB_TOKEN && {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  }),
});

async function fetchGitHub<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${GITHUB_API}${endpoint}`, {
    headers: getGitHubHeaders(),
  });

  if (!response.ok) {
    throw new Error(
      `GitHub API error: ${response.status} ${response.statusText}`,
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
    ),
  ]);

  const snapshot = await prisma.repositorySnapshot.create({
    data: {
      owner: repository.owner.login,
      name: repository.name,
      fullName: repository.full_name,
      stars: repository.stargazers_count,
      forks: repository.forks_count,
      contributors: contributors.length,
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

  const snapshots = await prisma.repositorySnapshot.findMany({
    where: {
  fullName: fullName,
},
    orderBy: {
      capturedAt: "asc",
    },
  });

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
    repository: fullName,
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