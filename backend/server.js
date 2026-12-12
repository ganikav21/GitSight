const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "GitSight backend is running!",
    authenticated: Boolean(GITHUB_TOKEN),
  });
});

// Generic GitHub API proxy
app.use("/api", async (req, res) => {
  try {
    if (!GITHUB_TOKEN) {
      return res.status(500).json({
        error: "GitHub token is not configured on the server.",
      });
    }

    const githubPath = req.originalUrl.replace(/^\/api/, "");

    const response = await fetch(
      `https://api.github.com${githubPath}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || "GitHub API request failed",
      });
    }

    res.status(response.status).json(data);

  } catch (error) {
    console.error("GitHub proxy error:", error.message);

    res.status(500).json({
      error: "Unable to communicate with GitHub API.",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`GitSight backend running at http://localhost:${PORT}`);
});