import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import { clearGitHubCache } from "../src/services/github.service";

describe("Repository Bus-Factor & Maintenance Risk Intelligence", () => {
  const originalToken = process.env.GITHUB_TOKEN;

  beforeEach(() => {
    clearGitHubCache();
    process.env.GITHUB_TOKEN = "test-token";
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

  it("flags high/critical risk for a single-maintainer stale repo with large backlog", async () => {
    const mockFetch = vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/stats/commit_activity")) {
        return new Response(
          JSON.stringify([{ total: 0 }, { total: 0 }, { total: 0 }, { total: 1 }]),
          { status: 200 },
        );
      }
      if (url.includes("/contributors")) {
        return new Response(
          JSON.stringify([
            { login: "solo-dev", contributions: 95 },
            { login: "helper", contributions: 5 },
          ]),
          { status: 200 },
        );
      }
      if (url.includes("/graphql")) {
        const body = String(init?.body ?? "");
        if (body.includes("openIssues")) {
          return new Response(
            JSON.stringify({
              data: {
                repository: {
                  openIssues: { totalCount: 80 },
                  closedIssues: { totalCount: 20 },
                },
              },
            }),
            { status: 200 },
          );
        }
        return new Response(
          JSON.stringify({
            data: {
              repository: {
                openPullRequests: { totalCount: 20 },
                closedPullRequests: { totalCount: 10 },
                mergedPullRequests: { totalCount: 10 },
              },
            },
          }),
          { status: 200 },
        );
      }
      return new Response("{}", { status: 404 });
    });

    vi.stubGlobal("fetch", mockFetch);

    const res = await request(app).get("/api/repositories/acme/legacy-lib/risk");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.busFactor).toBe(1);
    expect(res.body.data.topContributorShare).toBe(95);
    expect(["High", "Critical"]).toContain(res.body.data.riskLevel);
    expect(res.body.data.findings.length).toBeGreaterThanOrEqual(3);
  });

  it("reports low risk for a well-distributed, active repository", async () => {
    const mockFetch = vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/stats/commit_activity")) {
        return new Response(
          JSON.stringify([{ total: 15 }, { total: 22 }, { total: 18 }, { total: 25 }]),
          { status: 200 },
        );
      }
      if (url.includes("/contributors")) {
        return new Response(
          JSON.stringify(
            Array.from({ length: 12 }, (_, i) => ({
              login: `dev-${i}`,
              contributions: 100 - i * 3,
            })),
          ),
          { status: 200 },
        );
      }
      if (url.includes("/graphql")) {
        const body = String(init?.body ?? "");
        if (body.includes("openIssues")) {
          return new Response(
            JSON.stringify({
              data: {
                repository: {
                  openIssues: { totalCount: 10 },
                  closedIssues: { totalCount: 90 },
                },
              },
            }),
            { status: 200 },
          );
        }
        return new Response(
          JSON.stringify({
            data: {
              repository: {
                openPullRequests: { totalCount: 5 },
                closedPullRequests: { totalCount: 5 },
                mergedPullRequests: { totalCount: 90 },
              },
            },
          }),
          { status: 200 },
        );
      }
      return new Response("{}", { status: 404 });
    });

    vi.stubGlobal("fetch", mockFetch);

    const res = await request(app).get("/api/repositories/facebook/react/risk");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.busFactor).toBeGreaterThanOrEqual(5);
    expect(res.body.data.riskLevel).toBe("Low");
    expect(res.body.data.riskScore).toBeLessThan(25);
  });
});
