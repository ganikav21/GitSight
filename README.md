# GitSight – GitHub Repository Intelligence & Analytics Platform

<p align="center">
  <strong>Discover. Analyze. Compare.</strong>
</p>

GitSight is a web-based GitHub Repository Intelligence and Analytics Platform that helps developers, students, and researchers explore public GitHub repositories through interactive visualizations, repository insights, and comparative analytics.

The application integrates with the GitHub REST API to retrieve real-time public repository information and transform it into meaningful insights through an intuitive dashboard.

## 🚀 Key Features

### 1. Repository Search
- Search public GitHub repositories using keywords and technologies.
- Retrieve repository information directly from the GitHub REST API.
- Display repository descriptions, programming languages, stars, forks, and open issues.
- Sort search results by popularity.

### 2. Repository Analytics Dashboard
- View the total number of repositories found.
- Analyze aggregate stars, forks, and open issues.
- Visualize repository popularity through interactive charts.
- Compare stars and forks across search results.

### 3. Repository Health Score
GitSight introduces a heuristic-based Repository Health Score to evaluate repository health signals using publicly available GitHub data.

The score is calculated using four weighted categories:

| Category | Weight |
|---|---:|
| Development Activity | 30% |
| Community Engagement | 20% |
| Issue Management | 25% |
| Project Maintenance | 25% |

The feature provides:
- Overall health score out of 100.
- Visual score indicator.
- Individual category scores.
- Health status classification.
- Automated recommendations based on the evaluated signals.

**Important:** The score is a GitSight-defined heuristic, not an official GitHub rating or a comprehensive code-quality assessment. Open issue count is used as a backlog indicator, not as a measure of issue resolution quality.

### 4. Programming Language Distribution
- Retrieve repository language statistics.
- Display language distribution through interactive donut charts.
- Calculate the percentage of each programming language.
- Visualize language composition using progress bars.

### 5. Development Activity Insights
- Display recent repository commits.
- Identify top contributors.
- Show contributor contribution counts.
- Visualize weekly commit activity when GitHub provides the required statistics.

### 6. Repository Comparison
Compare two public GitHub repositories using their owner/repository identifiers.

Comparison metrics include:
- Stars
- Forks
- Watchers
- Open issues
- Repository size

The application identifies which repository leads each metric.

### 7. Bookmark Management
- Save interesting repositories.
- View saved repositories in a dedicated collection.
- Remove individual bookmarks.
- Clear the saved collection.
- Persist bookmarks using browser local storage.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| TypeScript | Type safety and structured development |
| Vite | Development server and build tooling |
| Tailwind CSS | Responsive user interface styling |
| Recharts | Interactive charts and data visualization |
| Lucide React | Interface icons |
| GitHub REST API | Public repository data retrieval |
| Browser Local Storage | Persistent bookmark management |

## 🏗️ System Architecture

GitSight follows a frontend-based architecture integrated with the GitHub REST API.

```text
                 USER
                  |
                  v
          REACT APPLICATION
                  |
          +-------+-------+
          |               |
          v               v
     SEARCH MODULE   COMPARISON MODULE
          |               |
          +-------+-------+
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
          +-------+--------+
          |       |        |
          v       v        v
       ANALYTICS HEALTH  INSIGHTS
       CHARTS    SCORE   DASHBOARD
          |       |        |
          +-------+--------+
                  |
                  v
           USER INTERFACE
```

## 🔗 GitHub API Integration

GitSight uses the GitHub REST API to retrieve public repository information.

Important API endpoints include:

| Endpoint | Purpose |
|---|---|
| `/search/repositories` | Search public repositories |
| `/repos/{owner}/{repo}` | Retrieve repository details |
| `/repos/{owner}/{repo}/languages` | Retrieve programming language statistics |
| `/repos/{owner}/{repo}/commits` | Retrieve recent commits |
| `/repos/{owner}/{repo}/contributors` | Retrieve contributor information |
| `/repos/{owner}/{repo}/stats/commit_activity` | Retrieve weekly commit activity |

The application processes the retrieved information and displays it through interactive dashboard components.

**API Documentation:** https://docs.github.com/en/rest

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
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- A GitHub account

### Step 1: Clone the repository

```bash
git clone https://github.com/ganikav21/gitsight.git
```

### Step 2: Navigate to the project directory

```bash
cd gitsight
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Start the development server

```bash
npm run dev
```

### Step 5: Open the application

Visit:

```text
http://localhost:5173/
```

### Step 6: Create a production build

```bash
npm run build
```

---

## 💡 What Makes GitSight Different?

GitHub provides repository information and development tools, but exploring multiple repositories and interpreting their metrics can require navigating several pages.

GitSight brings multiple repository exploration capabilities together in one dashboard.

Its key differentiator is the combination of:

- Repository discovery.
- Interactive analytics.
- Heuristic-based repository health evaluation.
- Development activity insights.
- Side-by-side repository comparison.
- Personalized repository bookmarks.

Rather than presenting repository statistics alone, GitSight organizes public GitHub signals into a unified interface that makes repository exploration easier.

## 🔮 Future Enhancements

Potential future improvements include:

- AI-powered repository summaries.
- Advanced repository health evaluation.
- Issue resolution and pull request analytics.
- Contributor activity timelines.
- Repository trend prediction.
- GitHub authentication and personalized dashboards.
- Advanced filtering and sorting.
- Historical repository performance tracking.

## ⚠️ Limitations

- The application currently focuses on public GitHub repositories.
- GitHub API rate limits may affect requests.
- Some repository statistics may temporarily be unavailable.
- Weekly commit activity depends on GitHub's availability of repository statistics.
- Health scores are heuristic estimates and should not be interpreted as definitive measures of software quality.
- Bookmark data is stored locally in the browser.

## 👩‍💻 Developer

**Ganika V**

Computer Science and Engineering Student

Atria Institute of Technology

GitHub: https://github.com/ganikav21

## 📜 License

This project is developed for academic and educational purposes.

---

<p align="center">
  <strong>GitSight – Discover the Story Behind Every Repository.</strong>
</p>