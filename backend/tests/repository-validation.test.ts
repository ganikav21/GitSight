import { describe, it, expect, vi, afterEach } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("Repository API Input Validation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // TEST 1: Empty search query
  it("should return 400 when search query is missing", async () => {
    const response = await request(app).get(
      "/api/repositories/search",
    );

    expect(response.status).toBe(400);

    expect(response.body).toMatchObject({
      success: false,
      message: "Invalid search parameters",
    });
  });

  // TEST 2: Empty search query with whitespace
  it("should return 400 when search query contains only spaces", async () => {
    const response = await request(app).get(
      "/api/repositories/search?q=%20%20%20",
    );

    expect(response.status).toBe(400);

    expect(response.body.success).toBe(false);
  });

  // TEST 3: Invalid search pagination
  it("should return 400 when search page is less than 1", async () => {
    const response = await request(app).get(
      "/api/repositories/search?q=react&page=0",
    );

    expect(response.status).toBe(400);

    expect(response.body).toMatchObject({
      success: false,
      message: "Invalid search parameters",
    });
  });

  // TEST 4: Search per_page exceeds maximum
  it("should return 400 when search per_page exceeds 30", async () => {
    const response = await request(app).get(
      "/api/repositories/search?q=react&per_page=31",
    );

    expect(response.status).toBe(400);

    expect(response.body.success).toBe(false);
  });

  // TEST 5: Invalid repository commit pagination
  it("should return 400 when commit pagination is invalid", async () => {
    const response = await request(app).get(
      "/api/repositories/facebook/react/commits?page=0",
    );

    expect(response.status).toBe(400);

    expect(response.body).toMatchObject({
      success: false,
      message: "Invalid repository or pagination parameters",
    });
  });

  // TEST 6: Commit per_page exceeds maximum
  it("should return 400 when commit per_page exceeds 100", async () => {
    const response = await request(app).get(
      "/api/repositories/facebook/react/commits?per_page=101",
    );

    expect(response.status).toBe(400);

    expect(response.body.success).toBe(false);
  });
});