<div align="center">

# 🔭 GitSight 2.0

### GitHub Repository Intelligence & Analytics Platform

![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&pause=1000&color=38BDF8&center=true&vCenter=true&width=750&lines=Discover+Repositories;Analyze+Development+Activity;Evaluate+Repository+Health;Understand+Open-Source+Growth)

**Discover. Analyze. Compare. Understand.**

Turning raw GitHub repository data into meaningful development intelligence.

![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)
![Issues](https://img.shields.io/badge/Issues-Explore-blue?style=for-the-badge&logo=github)
![Contributions](https://img.shields.io/badge/Contributions-Welcome-brightgreen?style=for-the-badge)

![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Backend-Express-000000?style=flat-square&logo=express)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite)
![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748?style=flat-square&logo=prisma)

[Explore GitSight](https://github.com/ganikav21/gitsight) • [Report an Issue](https://github.com/ganikav21/gitsight/issues) • [Contribute](https://github.com/ganikav21/gitsight/blob/main/CONTRIBUTING.md)

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Why GitSight?](#-why-gitsight)
- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Documentation](#-api-overview)
- [Testing](#-testing)
- [Future Roadmap](#-future-roadmap)
- [Limitations](#-limitations)
- [Contributing](#-contributing)
- [Project Maintainer](#-project-maintainer)

---

## 🌟 Overview

GitSight is a full-stack **GitHub Repository Intelligence and Analytics Platform** designed to transform publicly available GitHub data into meaningful development insights.

Rather than simply displaying repository statistics, GitSight combines repository discovery, development analytics, community engagement metrics, health evaluation and historical growth tracking into one interactive dashboard.

Powered by the GitHub REST API and a dedicated Express backend, GitSight processes repository information and presents it through visualisations, analytical indicators and historical comparisons.

Whether you're exploring open-source projects, evaluating repository health or studying development activity, GitSight helps you understand the story behind a repository.

> More than repository statistics. A deeper perspective on open-source development.

---

## 🎯 Why GitSight?

GitHub repositories generate enormous amounts of information, but understanding the overall health, development patterns and community engagement of a project often requires navigating multiple pages and analysing different metrics separately.

GitSight brings these insights together.

| Challenge | GitSight Solution |
|---|---|
| Difficult to understand repository statistics | Centralised analytics dashboard |
| Hard to evaluate repository maintenance | Repository Health Score |
| Development activity spread across GitHub | Development activity analytics |
| Difficult to compare projects | Side-by-side repository comparison |
| No convenient historical overview | Repository snapshot tracking |
| Repeated API requests | Backend caching mechanism |

---

## 🚀 Features

### 01. 🔍 Repository Discovery

Explore public GitHub repositories through an intuitive search experience.

- Search repositories using keywords.
- Discover repositories based on popularity.
- Retrieve repository information directly from GitHub.
- Explore stars, forks, open issues and programming languages.
- Access original repositories through GitHub links.

### 02. 📊 Interactive Analytics Dashboard

Transform repository information into an accessible visual experience.

- Centralised repository statistics.
- Aggregate stars, forks and open issues.
- Interactive charts and visual comparisons.
- Repository-level development metrics.
- Structured development insights.

### 03. 🛡️ Repository Health Intelligence

GitSight implements a heuristic-based Repository Health Score to evaluate repository activity and maintenance signals.

| Evaluation Category | Weight |
|---|---:|
| Development Activity | 30% |
| Community Engagement | 20% |
| Issue Management | 25% |
| Project Maintenance | 25% |
| **Total** | **100%** |

Health analysis includes:

- Overall health score out of 100.
- Individual category scores.
- Visual health indicators.
- Health status classification.
- Recommendations based on evaluated signals.

*Note: This is a GitSight-defined heuristic model, not an official GitHub rating or a definitive assessment of software quality.*

### 04. 💻 Programming Language Intelligence

Understand the technology composition of repositories.

- Retrieve programming language statistics.
- Calculate language distribution percentages.
- Interactive language visualisations.
- Identify primary programming languages.
- Compare language composition.

### 05. 📈 Development Activity Analytics

Explore how repositories evolve through their development activity.

- Recent commit history.
- Contributor information.
- Contributor activity statistics.
- Weekly commit activity.
- Development activity visualisations.

### 06. ⚖️ Repository Comparison

Compare two public GitHub repositories side by side.

Comparison metrics include:

- Stars
- Forks
- Watchers
- Open issues
- Repository size

Example comparisons:

- `facebook/react` vs `vuejs/core`
- `tensorflow/tensorflow` vs `pytorch/pytorch`
- `microsoft/TypeScript` vs `python/cpython`

### 07. 📌 Bookmark Management

Build a personalised collection of interesting repositories.

- Save repositories for future reference.
- Access saved repositories through a dedicated section.
- Remove individual bookmarks.
- Clear saved collections.
- Persist bookmarks using browser Local Storage.

### 08. 📉 Historical Repository Growth

Go beyond current repository statistics and explore how repositories change over time.

GitSight introduces historical repository snapshots using backend-integrated database storage.

- Capture repository snapshots.
- Store historical repository metrics.
- Track changes in stars and forks.
- Monitor contributor count changes.
- Track open issue count changes.
- Visualise historical repository growth.
- Explore previously captured snapshots.

### 09. ⚡ Intelligent API Caching

GitSight incorporates a server-side caching mechanism to improve API efficiency.

- Five-minute cache expiration.
- Cache successful GitHub GET requests.
- Reuse previously retrieved repository information.
- Monitor cache hits and misses.
- Calculate cache hit rate.
- Clear cached information when required.

### 10. 🔬 Issue & Pull Request Analytics

Explore repository collaboration and maintenance signals.

- Repository issue analytics.
- Open and closed issue statistics.
- Pull request analytics.
- Merged and unmerged pull request statistics.
- Community contribution insights.

---

## 🏗️ System Architecture

GitSight follows a full-stack architecture consisting of an interactive frontend, an Express backend, GitHub API integration and persistent database storage.

```mermaid
flowchart TD
    A[User] --> B[React Frontend]

    B --> C[Repository Discovery]
    B --> D[Analytics Dashboard]
    B --> E[Repository Comparison]

    C --> F[Express Backend]
    D --> F
    E --> F

    F --> G[Repository Services]
    F --> H[Cache Service]
    F --> I[Analytics Services]

    G --> J[GitHub REST API]
    H --> J
    I --> J

    G --> K[SQLite Database]
    K --> L[Historical Snapshots]

    J --> M[Repository Data]
    L --> N[Processed Insights]
    M --> N

    N --> O[Interactive Visualisations]
```

### Application Workflow

1. A user searches for or selects a public GitHub repository.
2. The frontend communicates with the GitSight backend.
3. The backend retrieves repository information through GitHub APIs.
4. The caching service checks whether previously retrieved information is available.
5. Repository data is processed by the relevant analytics services.
6. Historical repository snapshots are stored in SQLite when captured.
7. The frontend presents the resulting metrics through interactive dashboard components.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React | Component-based UI |
| Language | TypeScript | Type-safe development |
| Build Tool | Vite | Development and production builds |
| Styling | Tailwind CSS | Responsive UI |
| Visualisation | Recharts | Interactive analytics |
| Icons | Lucide React | Interface icons |
| Backend | Node.js | Server-side runtime |
| API Framework | Express.js | REST API development |
| Validation | Zod | Request validation |
| Database | SQLite | Persistent snapshot storage |
| ORM | Prisma | Database access |
| API Integration | GitHub REST API | Repository information |
| Testing | Vitest | Backend testing |
| API Testing | Supertest | HTTP endpoint testing |

---

## 📂 Project Structure

The repository is organised into separate frontend, backend, testing and configuration modules.

```text
gitsight/
│
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   │
│   └── PULL_REQUEST_TEMPLATE.md
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   │   └── prisma.ts
│   │   │
│   │   ├── controllers/
│   │   │   ├── health.controller.ts
│   │   │   ├── repository.controller.ts
│   │   │   ├── repository-snapshot.controller.ts
│   │   │   └── cache.controller.ts
│   │   │
│   │   ├── routes/
│   │   │   ├── health.routes.ts
│   │   │   ├── repository.routes.ts
│   │   │   ├── repository-snapshot.routes.ts
│   │   │   └── cache.routes.ts
│   │   │
│   │   ├── services/
│   │   │   ├── github.service.ts
│   │   │   └── repository-snapshot.service.ts
│   │   │
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── tests/
│   │   ├── app.test.ts
│   │   ├── github-cache.test.ts
│   │   ├── repository-error.test.ts
│   │   └── repository-validation.test.ts
│   │
│   ├── prisma.config.ts
│   ├── package.json
│   ├── package-lock.json
│   └── .gitignore
│
├── public/
│
├── src/
│   ├── App.tsx
│   ├── RepositoryGrowthAnalysis.tsx
│   ├── main.tsx
│   └── index.css
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
├── CONTRIBUTING.md
└── README.md
```

---

## ⚙️ Getting Started

Follow these instructions to run GitSight locally.

### Prerequisites

Make sure you have installed:

- Node.js (22 recommended)
- npm
- Git
- A GitHub account
- Internet connection

### 1. Clone the Repository

```bash
git clone https://github.com/ganikav21/gitsight.git
```

### 2. Navigate to the Project

```bash
cd gitsight
```

### 3. Install Frontend Dependencies

```bash
npm install
```

### 4. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory:

```env
DATABASE_URL="file:./dev.db"
GITHUB_TOKEN=your_github_token
```

Keep your GitHub token private. Never commit your `.env` file.

### 5. Initialise the Database

```bash
npx prisma migrate dev
```

Generate the Prisma Client if required:

```bash
npx prisma generate
```

### 6. Start the Backend

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 7. Start the Frontend

Open another terminal in the main project directory:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173/
```

### 8. Build the Applications

Frontend:

```bash
npm run build
```

Backend:

```bash
cd backend
npm run build
```

---

## 🔗 API Overview

GitSight exposes REST endpoints for repository information, analytics, caching and historical snapshots.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/health` | GET | Backend health check |
| `/api/repositories/search` | GET | Search repositories |
| `/api/repositories/:owner/:repo` | GET | Repository details |
| `/api/repositories/:owner/:repo/commits` | GET | Commit history |
| `/api/repositories/:owner/:repo/contributors` | GET | Contributor information |
| `/api/repositories/:owner/:repo/languages` | GET | Language statistics |
| `/api/repositories/:owner/:repo/commit-activity` | GET | Weekly commit activity |
| `/api/repositories/:owner/:repo/issues/analytics` | GET | Issue analytics |
| `/api/repositories/:owner/:repo/pulls/analytics` | GET | Pull request analytics |
| `/api/repositories/:owner/:repo/health` | GET | Repository health score |
| `/api/repositories/:owner/:repo/snapshot` | POST | Capture repository snapshot |
| `/api/repositories/:owner/:repo/growth` | GET | Historical growth analytics |
| `/api/cache/stats` | GET | Cache statistics |
| `/api/cache/clear` | DELETE | Clear GitHub API cache |

---

## 🧪 Testing

GitSight includes backend testing using Vitest and Supertest.

Run the complete backend test suite:

```bash
cd backend
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Current testing coverage includes:

- Root endpoint and health checks.
- GitHub API cache behaviour.
- Cache clearing.
- Repository not-found responses.
- GitHub API rate-limit responses.
- Unexpected server errors.
- Search query validation.
- Pagination validation.

---

## 🔮 Future Roadmap

GitSight is actively evolving. Potential future improvements include:

- [ ] AI-powered repository summaries.
- [ ] Advanced repository comparison.
- [ ] Repository trend analysis and prediction.
- [ ] Advanced contributor activity timelines.
- [ ] Export analytics to CSV and PDF.
- [ ] Enhanced issue and pull request intelligence.
- [ ] More comprehensive repository health evaluation.
- [ ] Advanced repository filtering.
- [ ] GitHub authentication and personalised dashboards.
- [ ] Additional historical growth visualisations.

Community contributions and new ideas are welcome!

---

## ⚠️ Limitations

- The platform currently focuses on publicly accessible GitHub repositories.
- GitHub API rate limits may affect requests.
- Some repository statistics may temporarily be unavailable.
- Weekly commit activity depends on GitHub's statistics availability.
- Repository health scores are heuristic estimates, not definitive software-quality measurements.
- Bookmarks are stored locally in the browser and are not synchronised across devices.
- Historical growth analysis depends on the snapshots captured by GitSight over time.

---

## 🤝 Contributing

GitSight welcomes developers interested in open-source development, analytics, backend engineering, frontend development and improving developer tools.

Whether you're fixing a bug, improving the interface, optimising an API or introducing a new analytical feature, contributions are appreciated.

Before contributing:

1. Read [CONTRIBUTING.md](CONTRIBUTING.md).
2. Explore the [existing issues](https://github.com/ganikav21/gitsight/issues).
3. Choose an appropriate task.
4. Follow the repository's contribution guidelines.
5. Submit a pull request with a clear explanation of your changes.

Let's build something meaningful together!

---

## 👩‍💻 Project Maintainer

### Ganika V

Computer Science and Engineering  
Atria Institute of Technology

[![GitHub](https://img.shields.io/badge/GitHub-ganikav21-181717?style=for-the-badge&logo=github)](https://github.com/ganikav21)

---

## 📜 License

Copyright © 2027 GANIKA V. All Rights Reserved.

GitSight 2.0 is proprietary software. All rights to its source code, architecture, design, documentation and associated assets are reserved by the project owner.

Contributions are welcome through forks and pull requests to the original repository, subject to the project's contribution guidelines.

Forking for contribution purposes does not grant permission to independently redistribute, commercialise, rebrand or publish copies of GitSight.

For complete permissions and restrictions, please refer to the [LICENSE](LICENSE) file.

---

<div align="center">

![Closing Animation](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1000&color=38BDF8&center=true&vCenter=true&width=700&lines=Discover+the+Story+Behind+Every+Repository;Explore.+Understand.+Contribute.)

**Built to turn repository data into meaningful development intelligence.**

⭐ If you find GitSight interesting, consider starring the repository!

[Explore GitSight](https://github.com/ganikav21/gitsight) • [Report an Issue](https://github.com/ganikav21/gitsight/issues) • [Contribute](https://github.com/ganikav21/gitsight/blob/main/CONTRIBUTING.md)

</div>
