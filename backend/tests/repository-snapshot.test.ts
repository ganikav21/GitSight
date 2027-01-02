import { describe, it, expect, vi, afterEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import prisma from "../src/config/prisma";

describe("Repository Snapshot Reliability", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("handles 204 No Content from contributors endpoint for empty repositories", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            full_name: "Acme/EmptyRepo",
            owner: { login: "Acme" },
            name: "EmptyRepo",
            stargazers_count: 1,
            forks_count: 0,
            open_issues_count: 0,
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    vi.stubGlobal("fetch", mockFetch);

    const createSpy = vi
      .spyOn(prisma.repositorySnapshot, "create")
      .mockResolvedValue({
        id: 1,
        owner: "Acme",
        name: "EmptyRepo",
        fullName: "Acme/EmptyRepo",
        stars: 1,
        forks: 0,
        contributors: 0,
        openIssues: 0,
        capturedAt: new Date("2027-01-01T00:00:00Z"),
      });

    const res = await request(app).post(
      "/api/repositories/Acme/EmptyRepo/snapshot",
    );

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ contributors: 0 }),
      }),
    );
  });

  it("matches snapshots case-insensitively in growth endpoint", async () => {
    vi.spyOn(prisma.repositorySnapshot, "findMany").mockResolvedValue([
      {
        id: 1,
        owner: "Facebook",
        name: "React",
        fullName: "Facebook/React",
        stars: 100,
        forks: 10,
        contributors: 5,
        openIssues: 2,
        capturedAt: new Date("2027-01-01T00:00:00Z"),
      },
      {
        id: 2,
        owner: "Facebook",
        name: "React",
        fullName: "Facebook/React",
        stars: 150,
        forks: 15,
        contributors: 7,
        openIssues: 4,
        capturedAt: new Date("2027-01-02T00:00:00Z"),
      },
    ]);

    const res = await request(app).get(
      "/api/repositories/facebook/react/growth",
    );

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalSnapshots).toBe(2);
    expect(res.body.data.growth).toEqual({
      stars: 50,
      forks: 5,
      contributors: 2,
      openIssues: 2,
    });
  });

  it("propagates 404 from GitHub instead of returning 500 on snapshot capture", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "Not Found" }), {
        status: 404,
        statusText: "Not Found",
      }),
    );
    vi.stubGlobal("fetch", mockFetch);

    const res = await request(app).post(
      "/api/repositories/ghost/does-not-exist/snapshot",
    );

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("rejects invalid owner/repo names with 400 on snapshot endpoints", async () => {
    const res = await request(app).get(
      "/api/repositories/-invalid/react/growth",
    );
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
