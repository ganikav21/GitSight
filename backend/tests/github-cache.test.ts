import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import {
  getRepositoryDetails,
  getGitHubCacheStats,
  clearGitHubCache,
} from "../src/services/github.service";

describe("GitHub API Cache Tests", () => {
  beforeEach(() => {
    clearGitHubCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("should fetch repository details from GitHub on the first request", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          name: "react",
          full_name: "facebook/react",
          stargazers_count: 200000,
        }),
        { status: 200 },
      ),
    );

    vi.stubGlobal("fetch", mockFetch);

    const result = await getRepositoryDetails("facebook", "react");

    expect(result.name).toBe("react");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("should return cached data on repeated requests", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          name: "react",
          full_name: "facebook/react",
          stargazers_count: 200000,
        }),
        { status: 200 },
      ),
    );

    vi.stubGlobal("fetch", mockFetch);

    await getRepositoryDetails("facebook", "react");

    const result = await getRepositoryDetails("facebook", "react");

    expect(result.name).toBe("react");

    // Only one actual GitHub request should occur.
    expect(mockFetch).toHaveBeenCalledTimes(1);

    expect(getGitHubCacheStats().cacheHits).toBe(1);
  });

  it("should clear cached data successfully", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          name: "react",
          full_name: "facebook/react",
        }),
        { status: 200 },
      ),
    );

    vi.stubGlobal("fetch", mockFetch);

    await getRepositoryDetails("facebook", "react");

    expect(getGitHubCacheStats().totalEntries).toBe(1);

    const result = clearGitHubCache();

    expect(result.success).toBe(true);
    expect(result.clearedEntries).toBe(1);
    expect(getGitHubCacheStats().totalEntries).toBe(0);
  });

  it("should not cache failed GitHub API requests", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          message: "Not Found",
        }),
        { status: 404 },
      ),
    );

    vi.stubGlobal("fetch", mockFetch);

    await expect(
      getRepositoryDetails("invalid-owner", "invalid-repo"),
    ).rejects.toThrow();

    expect(getGitHubCacheStats().totalEntries).toBe(0);
  });
});