# 🔍 GitSight – GitHub Repository Intelligence & Analytics Platform

<p align="center">
  <strong>Explore. Analyze. Compare. Understand.</strong>
</p>

<p align="center">
  A web-based platform that transforms GitHub repository data into meaningful insights through interactive analytics and visualizations.
</p>

---

## 📌 Overview

**GitSight** is a web-based GitHub Repository Intelligence and Analytics Platform designed to simplify the process of discovering, exploring, analyzing and comparing public GitHub repositories.

It integrates with the GitHub REST API to retrieve repository information and presents the data through an interactive dashboard containing statistics, charts, repository insights and comparison tools.

Instead of manually navigating multiple GitHub pages, users can explore important repository metrics in one centralized interface.

### 🎯 Project Objective

To provide developers, students and researchers with a simplified way to understand repository performance, programming language distribution, development activity and project statistics.

---

## ✨ Features

### 1. 🔎 Repository Search
- Search public GitHub repositories.
- Retrieve repository information directly from GitHub.
- Explore repository details through interactive cards.

### 2. 📊 Dashboard Analytics
- View repository statistics.
- Analyze stars, forks and open issues.
- Visualize repository data through interactive charts.

### 3. 📈 Repository Insights
- Explore programming language distribution.
- View recent commits.
- Identify top contributors.
- Examine weekly commit activity when GitHub provides the data.

### 4. ⚖️ Repository Comparison
- Compare two public GitHub repositories.
- Analyze stars, forks, watchers and open issues.
- Compare repository size.
- Identify which repository leads in individual metrics.

### 5. ⭐ Bookmark Management
- Save interesting repositories.
- Access saved repositories through a dedicated bookmarks section.
- Remove individual bookmarks or clear saved repositories.
- Retain bookmarks using browser localStorage.

### 6. 🔗 GitHub Integration
- Retrieve public repository data through the GitHub REST API.
- Navigate directly to original GitHub repositories.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Interactive user interface |
| TypeScript | Type safety and application logic |
| Vite | Development server and build tool |
| Tailwind CSS | Responsive UI styling |
| GitHub REST API | Repository data retrieval |
| Recharts | Data visualization and charts |
| Lucide React | Interface icons |
| Browser localStorage | Bookmark persistence |
| npm | Package and dependency management |
| Git & GitHub | Version control and source code hosting |

---

## 🏗️ System Architecture

GitSight follows a frontend-based architecture.

```text
              USER
                |
                v
         REACT FRONTEND
                |
                v
       APPLICATION LOGIC
          (TypeScript)
                |
                v
        GITHUB REST API
                |
                v
          JSON RESPONSE
                |
                v
         DATA PROCESSING
                |
          +-----+-----+
          |           |
          v           v
       RECHARTS    REACT UI
       ANALYTICS   DASHBOARD
          |           |
          +-----+-----+
                |
                v
          USER INSIGHTS

       BROWSER LOCAL STORAGE
                |
                v
         BOOKMARK MANAGEMENT
```

### Application Workflow

1. The user searches for a GitHub repository or enters two repositories for comparison.
2. The React application sends requests to the GitHub REST API.
3. GitHub returns repository information in JSON format.
4. TypeScript application logic processes and manages the retrieved information.
5. Recharts visualizes selected metrics through interactive charts.
6. The dashboard displays repository insights and comparison results.
7. Bookmarked repositories are stored in browser localStorage.

---

## 🔌 GitHub REST API Integration

GitSight uses the GitHub REST API to retrieve publicly available repository information.

| API Endpoint | Function |
|---|---|
| `/search/repositories` | Search public repositories |
| `/repos/{owner}/{repo}` | Retrieve repository details |
| `/repos/{owner}/{repo}/languages` | Retrieve programming languages |
| `/repos/{owner}/{repo}/commits` | Retrieve recent commits |
| `/repos/{owner}/{repo}/contributors` | Retrieve contributor information |
| `/repos/{owner}/{repo}/stats/commit_activity` | Retrieve weekly commit activity |

**Example repositories for comparison:**

- `facebook/react`
- `vuejs/core`

Repository information is retrieved dynamically from GitHub rather than being manually entered as sample statistics.

**Note:** GitHub applies rate limits to unauthenticated API requests. Some repository activity statistics may also be temporarily unavailable.

---

## 🚀 Getting Started

Follow these steps to run GitSight locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [Visual Studio Code](https://code.visualstudio.com/)
- Internet connection

### 1. Clone the Repository

```bash
git clone https://github.com/ganikav21/GitSight.git
```

### 2. Navigate to the Project Directory

```bash
cd GitSight
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open in Browser

Visit:

```text
http://localhost:5173/
```

GitSight should now be running locally.

### 6. Create a Production Build

```bash
npm run build
```

---

## 📂 Project Structure

```text
GitSight/
│
├── public/
│
├── src/
│   ├── assets/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 💡 Problem Solved

GitHub provides extensive information about repositories, but exploring and comparing multiple projects can require navigating different pages and interpreting raw statistics.

GitSight addresses this by:

- Centralizing important repository information.
- Simplifying repository discovery.
- Providing visual representations of repository metrics.
- Enabling side-by-side repository comparisons.
- Allowing users to save repositories for future reference.

---

## 🆚 What Makes GitSight Different?

| Traditional GitHub Exploration | GitSight |
|---|---|
| Navigate through multiple repository sections | Centralized analytics dashboard |
| Manually compare repository statistics | Dedicated comparison interface |
| Interpret raw numerical information | Interactive data visualizations |
| Repeatedly search for interesting repositories | Dedicated bookmarks section |

**GitSight complements GitHub by providing a focused repository analytics experience rather than replacing GitHub's code-hosting and collaboration capabilities.**

---

## 🔮 Future Enhancements

The following features are planned for future versions:

- **User Authentication:** Personalized accounts and dashboards.
- **Supabase Integration:** Cloud-based storage for bookmarks and user preferences.
- **Advanced Search Filters:** Filter repositories by language, stars, topics and update dates.
- **Issue and Pull Request Analytics:** Analyze project maintenance and contribution trends.
- **Historical Analytics:** Track repository growth and activity over time.
- **AI-Powered Recommendations:** Recommend repositories based on technologies and user interests.
- **Report Generation:** Export analytics and comparison reports as PDF or CSV.
- **GitHub Authentication:** Secure authenticated API access and improved rate-limit handling.

---

## 🎓 Project Information

| Field | Details |
|---|---|
| Project Name | GitSight |
| Project Category | Web Development |
| Domain | Software Engineering |
| Frontend | React.js, TypeScript |
| Styling | Tailwind CSS |
| Data Source | GitHub REST API |
| Visualization | Recharts |

---

## 📚 References

- [GitHub REST API Documentation](https://docs.github.com/en/rest)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vite.dev/guide/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Recharts Documentation](https://recharts.org/en-US/)
- [Lucide Documentation](https://lucide.dev/guide/)

---

## 👩‍💻 Author

**Ganika V**

Computer Science and Engineering Student

GitHub: [@ganikav21](https://github.com/ganikav21)

---

<p align="center">
  <strong>GitSight – Turning GitHub Repository Data into Meaningful Insights.</strong>
</p>