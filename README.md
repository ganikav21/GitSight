# GitSight – GitHub Repository Intelligence & Analytics Platform

<p align="center">
  <strong>Discover. Analyze. Compare.</strong>
  <br/>
  Turning GitHub repository data into meaningful development insights.
</p>

---

## 📌 Project Overview

GitSight is a web-based **GitHub Repository Intelligence and Analytics Platform** designed to help developers, students, and researchers explore, analyze, and compare public GitHub repositories through an interactive analytics dashboard.

Integrated with the GitHub REST API, GitSight retrieves publicly available repository information and transforms raw development data into meaningful insights through interactive visualizations, repository health evaluation, and comparative analytics.

The platform brings multiple repository exploration capabilities together in one place, making it easier to understand repository popularity, development activity, community engagement, and maintenance signals.

---

## 🚀 Key Features

### 1. Repository Search & Discovery

Explore public GitHub repositories through an intuitive search interface.

- Search repositories using keywords and technologies.
- Retrieve repository information directly from the GitHub REST API.
- Display repository descriptions, programming languages, stars, forks, and open issues.
- Sort search results by popularity.
- Access original repositories through GitHub links.

### 2. Interactive Analytics Dashboard

Get an overview of repository statistics through a centralized dashboard.

- View the total number of repositories found.
- Analyze aggregate stars, forks, and open issues.
- Visualize repository popularity through interactive charts.
- Compare stars and forks across search results.
- Explore repository-level statistics in a structured interface.

### 3. Repository Health Score

GitSight introduces a **heuristic-based Repository Health Score** to evaluate repository health signals using publicly available GitHub data.

The score is calculated using four weighted categories:

| Evaluation Category | Weight |
|---|---:|
| Development Activity | 30% |
| Community Engagement | 20% |
| Issue Management | 25% |
| Project Maintenance | 25% |
| **Total** | **100%** |

**Health Score Capabilities:**
- Overall repository health score out of 100.
- Visual score indicator.
- Individual category scores.
- Health status classification.
- Automated recommendations based on evaluated signals.

**Scoring Methodology:** The score uses repository activity, commit recency, community signals, issue backlog, and repository update recency as indicators.

*Note: This is a GitSight-defined heuristic, not an official GitHub rating or comprehensive code-quality assessment. Open issue count is treated as a backlog indicator, not a measure of issue resolution quality.*

### 4. Programming Language Distribution

Understand the technology composition of individual repositories.

- Retrieve repository language statistics.
- Display language distribution through interactive donut charts.
- Calculate the percentage of each programming language.
- Visualize language composition using progress bars.
- Identify the primary programming languages used in a project.

### 5. Development Activity Insights

Explore repository development activity and contribution patterns.

- Display recent repository commits.
- Identify top contributors.
- Show contributor contribution counts.
- Visualize weekly commit activity when GitHub provides the required statistics.
- Explore recent development updates.

### 6. Repository Comparison

Compare two public GitHub repositories side by side using their owner/repository identifiers.

**Comparison Metrics:**

- Stars
- Forks
- Watchers
- Open issues
- Repository size

The comparison dashboard highlights metric differences and identifies which repository leads each category.

Example repositories for comparison:

- `facebook/react` vs `vuejs/core`
- `tensorflow/tensorflow` vs `pytorch/pytorch`
- `microsoft/TypeScript` vs `python/cpython`

### 7. Bookmark Management

Create a personalized collection of interesting repositories.

- Save repositories for future reference.
- View saved repositories in a dedicated bookmarks section.
- Remove individual bookmarks.
- Clear the saved collection.
- Persist bookmarks using browser Local Storage.

---

## 🛠️ Technologies & Tools

GitSight is developed using a modern frontend technology stack.

| Technology | Purpose |
|---|---|
| React.js | Component-based frontend development |
| TypeScript | Type safety and structured development |
| Vite | Development server and build tooling |
| Tailwind CSS | Responsive user interface styling |
| Recharts | Interactive charts and data visualization |
| Lucide React | Interface icons |
| GitHub REST API | Public repository data retrieval |
| Browser Local Storage | Persistent bookmark management |

---

## 🏗️ System Architecture

GitSight follows a frontend-based architecture integrated with the GitHub REST API.

```text
                       USER
                         |
                         v
                 REACT APPLICATION
                         |
             +-----------+-----------+
             |           |           |
             v           v           v
         SEARCH      ANALYTICS   COMPARISON
         MODULE      DASHBOARD    MODULE
             |           |           |
             +-----------+-----------+
                         |
                         v
                  GITHUB REST API
                         |
                         v
                 PUBLIC GITHUB DATA
                         |
                         v
                  DATA PROCESSING
                         |
             +-----------+-----------+
             |           |           |
             v           v           v
          LANGUAGE   HEALTH SCORE  ACTIVITY
          ANALYSIS   EVALUATION    INSIGHTS
             |           |           |
             +-----------+-----------+
                         |
                         v
                  VISUALIZATION
                         |
                         v
                  USER DASHBOARD

             BOOKMARK MANAGEMENT
                  |
                  v
              LOCAL STORAGE
```

### Application Workflow

1. The user searches for a repository or selects a repository from the results.
2. GitSight sends requests to the GitHub REST API.
3. Public repository data is retrieved.
4. The application processes the retrieved information.
5. Repository statistics are transformed into charts, metrics, and health indicators.
6. The dashboard presents the insights through interactive components.
7. Bookmarked repositories are saved locally in the browser.

---

## 🔗 GitHub REST API Integration

GitSight uses the GitHub REST API to retrieve publicly available repository information.

Important API endpoints include:

| API Endpoint | Functionality |
|---|---|
| `/search/repositories` | Search public repositories |
| `/repos/{owner}/{repo}` | Retrieve repository details |
| `/repos/{owner}/{repo}/languages` | Retrieve programming language statistics |
| `/repos/{owner}/{repo}/commits` | Retrieve recent commit history |
| `/repos/{owner}/{repo}/contributors` | Retrieve contributor information |
| `/repos/{owner}/{repo}/stats/commit_activity` | Retrieve weekly commit activity |

The application processes the retrieved information and presents it through interactive dashboard components.

**Official API Documentation:** [GitHub REST API](https://docs.github.com/en/rest)

*Unauthenticated API requests are subject to GitHub rate limits. Certain repository statistics may also be temporarily unavailable.*

---

## 📂 Project Structure

```text
gitsight/
│
├── public/
│
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

Follow these steps to run GitSight locally.

### Prerequisites

- Node.js
- npm
- Git
- Internet connection for GitHub API requests

### Step 1: Clone the Repository

```bash
git clone https://github.com/ganikav21/gitsight.git
```

### Step 2: Navigate to the Project Directory

```bash
cd gitsight
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Development Server

```bash
npm run dev
```

### Step 5: Open the Application

Visit the local development URL displayed in your terminal:

```text
http://localhost:5173/
```

### Step 6: Generate a Production Build

```bash
npm run build
```

---

## 💡 What Makes GitSight Different?

GitHub provides extensive repository information and development tools. However, exploring multiple repositories, interpreting their metrics, and comparing their activity can require navigating several different pages.

**GitSight brings these capabilities together through a unified repository intelligence dashboard.**

Its key differentiators include:

- **Centralized Discovery:** Explore public repositories through one search interface.
- **Visual Analytics:** Convert repository statistics into interactive charts.
- **Health Evaluation:** Assess repository activity and maintenance signals through a weighted heuristic model.
- **Development Insights:** Explore commits, contributors, programming languages, and activity.
- **Comparative Analysis:** Evaluate two repositories using multiple performance indicators.
- **Personalized Exploration:** Save and organize repositories through bookmarks.

Rather than displaying repository statistics alone, GitSight organizes publicly available GitHub signals into an accessible interface that simplifies repository exploration and analysis.

---

## 🔮 Future Enhancements

Potential improvements planned for future versions include:

- AI-powered repository summaries.
- Advanced repository health evaluation.
- Pull Request and Issue Intelligence Dashboard.
- Issue resolution and pull request analytics.
- Advanced contributor activity timelines.
- Repository trend analysis and prediction.
- GitHub authentication and personalized dashboards.
- Advanced repository filtering and sorting.
- Historical repository performance tracking.

---

## ⚠️ Limitations

- The current application focuses on publicly accessible GitHub repositories.
- GitHub API rate limits may affect requests.
- Some repository statistics may temporarily be unavailable.
- Weekly commit activity depends on GitHub's availability of repository statistics.
- Health scores are heuristic estimates and should not be interpreted as definitive measures of software quality.
- Bookmark information is stored locally in the browser and is not synchronized across devices.

---

## 👩‍💻 Developer

**Ganika V**

Computer Science and Engineering Student  
Atria Institute of Technology

GitHub: [@ganikav21](https://github.com/ganikav21)

---

## 📜 License

This project is developed for academic and educational purposes.

---

<p align="center">
  <strong>GitSight – Discover the Story Behind Every Repository.</strong>
  <br/>
  Built to turn repository data into meaningful insights.
</p>
---

## Webhook Integration Test

This section is temporarily added to verify GitHub webhook integration for Winter of Code Social 2026.

Webhook events are monitored to ensure repository activity is delivered successfully.
