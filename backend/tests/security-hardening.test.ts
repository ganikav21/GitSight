import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import {
  clearGitHubCache,
  getRepositoryDetails,
} from "../src/services/github.service";

describe("Security Hardening & REST Auth", () => {
  const originalToken = process.env.GITHUB_TOKEN;

  beforeEach(() => {
    clearGitHubCache();
  });

  afterEach(() => {
    if (originalToken === undefined) {
      delete process.env.GITHUB_TOKEN;
    } else {
      process.env.GITHUB_TOKEN = originalToken;
    }
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sets baseline security headers and disables x-powered-by", async () => {
    const res = await request(app).get("/");

    expect(res.status).toBe(200);
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("DENY");
    expect(res.headers["referrer-policy"]).toBe("no-referrer");
  });

  it("rejects invalid owner and repo names with 400 before calling GitHub", async () => {
    const mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);

    const badOwners = ["-bad", "bad-", "bad--name$"];
    for (const owner of badOwners) {
      const res = await request(app).get(`/api/repositories/${owner}/react`);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    }

    const badRepos = ["..", "bad repo!", "bad$repo"];
    for (const repo of badRepos) {
      const res = await request(app).get(
        `/api/repositories/facebook/${encodeURIComponent(repo)}`,
      );
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    }

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("attaches Authorization Bearer header on GitHub REST calls when GITHUB_TOKEN is set", async () => {
    process.env.GITHUB_TOKEN = "test-gh-token-123";
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ name: "react" }), { status: 200 }),
    );
    vi.stubGlobal("fetch", mockFetch);

    await getRepositoryDetails("facebook", "react");

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [, init] = mockFetch.mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer test-gh-token-123");
    expect(init.signal).toBeDefined();
  });

  it("maps upstream timeout errors to 504 GitHubApiError", async () => {
    const timeoutErr = new Error("The operation was aborted due to timeout");
    timeoutErr.name = "TimeoutError";
    const mockFetch = vi.fn().mockRejectedValue(timeoutErr);
    vi.stubGlobal("fetch", mockFetch);

    const res = await request(app).get("/api/repositories/facebook/react");

    expect(res.status).toBe(504);
    expect(res.body.success).toBe(false);
  });
});
