import { describe, it, expect, vi, afterEach } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("Repository API Error Handling", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // TEST 1: Repository Not Found (404)
  it("should return 404 when a repository does not exist", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ message: "Not Found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    vi.stubGlobal("fetch", mockFetch);

    const response = await request(app).get(
      "/api/repositories/invalid-owner/invalid-repository",
    );

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      message: "Repository not found",
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  // TEST 2: GitHub API Rate Limit (403)
  it("should return 403 when GitHub API rate limit is exceeded", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ message: "API rate limit exceeded" }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    vi.stubGlobal("fetch", mockFetch);

    const response = await request(app).get(
      "/api/repositories/test-owner/test-repository",
    );

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({
      success: false,
      message: "GitHub API rate limit may have been exceeded",
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  // TEST 3: Unexpected Internal Server Error (500)
  it("should return 500 when an unexpected error occurs", async () => {
    const mockFetch = vi.fn().mockRejectedValue(
      new Error("Unexpected network failure"),
    );

    vi.stubGlobal("fetch", mockFetch);

    const response = await request(app).get(
      "/api/repositories/test-owner/test-repository",
    );

    expect(response.status).toBe(500);

    expect(response.body).toMatchObject({
      success: false,
      message: "Internal server error",
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});