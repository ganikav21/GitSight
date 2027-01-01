import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../src/app";

describe("GitSight Backend API Tests", () => {
  it("should return a welcome message from the root endpoint", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      message: "Welcome to GitSight 2.0 Backend!",
      status: "Server is running",
    });
  });

  it("should return a successful health check", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
  });
});