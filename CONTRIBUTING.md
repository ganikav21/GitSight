# 🤝 Contributing to GitSight 2.0

First of all, thank you for your interest in contributing to **GitSight 2.0**!

GitSight is an open-source GitHub Repository Intelligence and Analytics Platform. Our goal is to make repository exploration more insightful through analytics, visualizations, repository health evaluation and historical growth tracking.

We welcome developers of all experience levels. Whether you're making your first open-source contribution or have worked on several projects, your ideas and efforts are appreciated.

Let's build something meaningful together!

---

## 📌 Table of Contents

1. Getting Started
2. Project Setup
3. Finding an Issue
4. Contribution Workflow
5. Development Guidelines
6. Testing Your Changes
7. Pull Request Guidelines
8. Commit Message Convention
9. AI-Assisted Contributions
10. Community Guidelines

---

## 1. Getting Started

Before contributing, make sure you have:

- Git installed.
- Node.js 22 or a compatible version.
- npm installed.
- A GitHub account.
- Basic knowledge of JavaScript/TypeScript.
- Familiarity with React is helpful for frontend contributions.
- Familiarity with Node.js and Express is helpful for backend contributions.

If you're new to open source, don't worry! Start with beginner-friendly issues and ask questions whenever you need help.

---

## 2. Project Setup

### Step 1: Fork the Repository

Visit the GitSight repository:

https://github.com/ganikav21/gitsight

Click the **Fork** button to create your own copy.

### Step 2: Clone Your Fork

```bash
git clone https://github.com/YOUR-USERNAME/gitsight.git
cd gitsight
```

### Step 3: Install Frontend Dependencies

From the project root:

```bash
npm install
```

### Step 4: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 5: Configure Environment Variables

Create a `.env` file inside the `backend` directory.

```env
DATABASE_URL="file:./dev.db"
GITHUB_TOKEN=your_github_token
```

Keep your GitHub token private. Never commit your `.env` file or expose credentials in source code.

### Step 6: Initialize the Database

```bash
npx prisma migrate dev
npx prisma generate
```

### Step 7: Start the Backend

```bash
npm run dev
```

The backend should run at:

`http://localhost:5000`

### Step 8: Start the Frontend

Open another terminal in the main project directory:

```bash
npm run dev
```

The frontend should run at:

`http://localhost:5173/`

You can now explore GitSight locally!

---

## 3. Finding an Issue

Before starting development, explore the repository's **Issues** section.

Issues describe improvements, bugs, features and other tasks that need attention.

Each issue may include:

- A clear problem statement.
- Expected outcome.
- Relevant files or modules.
- Difficulty level.
- Additional implementation guidance.

### Difficulty Labels

GitSight uses the following difficulty levels:

| Label | Difficulty | Description |
|---|---|---|
| `level 1` | Beginner | Small fixes, documentation and straightforward improvements. |
| `level 2` | Intermediate | Feature enhancements, component development and API improvements. |
| `level 3` | Advanced | Complex features, architecture changes and challenging technical tasks. |

For Winter of Code Social contributions, eligible issues and pull requests must also follow the program's required labeling rules.
### Winter of Code Social Requirements

For eligible Winter of Code Social contributions, every pull request must include:

- The `wocs` label.
- Exactly one difficulty label: `level 1`, `level 2`, or `level 3`.

Points are awarded according to the difficulty:

| Difficulty | Points |
|---|---:|
| Level 1 | 2 |
| Level 2 | 5 |
| Level 3 | 11 |

Please ensure your pull request has the correct labels before requesting a review.

### Claiming an Issue

1. Read the issue description carefully.
2. Check whether someone is already working on it.
3. Comment on the issue expressing your interest.
4. Wait for maintainer confirmation before beginning work.
5. Ask questions if any requirement is unclear.

Please avoid working on multiple issues simultaneously without coordinating with the maintainers.

---

## 4. Contribution Workflow

Follow this workflow when making changes.

### Step 1: Sync Your Fork

```bash
git remote add upstream https://github.com/ganikav21/gitsight.git
git fetch upstream
git checkout main
git merge upstream/main
```

If you have already configured the upstream remote, you don't need to add it again.

### Step 2: Create a Branch

Create a separate branch for your contribution.

Recommended naming convention:

```bash
git checkout -b feature/your-feature-name
```

Examples:

```bash
git checkout -b feature/repository-comparison
git checkout -b fix/dashboard-layout
git checkout -b docs/setup-guide
```

### Step 3: Make Your Changes

- Work only on the relevant parts of the project.
- Follow the existing code structure.
- Avoid unnecessary modifications.
- Keep your implementation readable and maintainable.
- Test your changes before submitting them.

### Step 4: Commit Your Changes

```bash
git add .
git commit -m "feat: add repository comparison"
```

### Step 5: Push Your Branch

```bash
git push origin feature/your-feature-name
```

### Step 6: Open a Pull Request

Visit your fork on GitHub and select **Compare & pull request**.

Submit your changes to the main GitSight repository.

---

## 5. Development Guidelines

We want GitSight to remain clean, maintainable and beginner-friendly.

Please follow these guidelines:

### General

- Write readable and understandable code.
- Use meaningful variable and function names.
- Avoid duplicate or unnecessary code.
- Handle errors appropriately.
- Avoid introducing unnecessary dependencies.
- Keep changes focused on the issue being addressed.

### Frontend

- Use React functional components.
- Use TypeScript for type safety.
- Follow the existing component structure.
- Maintain a consistent interface and visual design.
- Ensure components are responsive.
- Include loading, empty and error states where appropriate.

### Backend

- Follow the existing Express architecture.
- Keep routes, controllers and services organized.
- Validate incoming request data.
- Handle API errors properly.
- Avoid exposing sensitive information.
- Keep database operations consistent with the existing Prisma setup.

### Documentation

- Update documentation when introducing new functionality.
- Include setup instructions when necessary.
- Explain new API endpoints and important configuration changes.

---

## 6. Testing Your Changes

Before submitting a pull request, make sure your changes do not break existing functionality.

### Frontend Build

From the project root:

```bash
npm run build
```

### Backend Build

From the backend directory:

```bash
npm run build
```

### Backend Tests

```bash
npm test
```

Please ensure that:

- Existing tests continue to pass.
- New functionality is tested where appropriate.
- No TypeScript build errors are introduced.
- The application behaves as expected locally.

If a test cannot be run because of an external dependency, mention that clearly in your pull request.

---

## 7. Pull Request Guidelines

A good pull request should make it easy for maintainers to understand and review your contribution.

Please include:

- A descriptive title.
- The issue being addressed.
- A brief explanation of the implementation.
- Important changes made.
- Screenshots or recordings for UI changes, where applicable.
- Tests performed.
- Any known limitations.

### Pull Request Checklist

Before submitting, verify:

- [ ] My changes address the selected issue.
- [ ] I followed the existing project structure.
- [ ] I tested my implementation.
- [ ] Existing functionality has not been unintentionally affected.
- [ ] I have not committed secrets or environment files.
- [ ] I have updated documentation where necessary.
- [ ] My pull request contains only relevant changes.

Please avoid submitting incomplete, unrelated or duplicate pull requests.

---

## 8. Commit Message Convention

Use clear and descriptive commit messages.

Recommended prefixes:

| Prefix | Purpose |
|---|---|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation changes |
| `style:` | Formatting and styling |
| `refactor:` | Code restructuring |
| `test:` | Adding or updating tests |
| `perf:` | Performance improvements |
| `chore:` | Maintenance tasks |

Examples:

```bash
git commit -m "feat: add repository activity timeline"
git commit -m "fix: resolve dashboard loading issue"
git commit -m "docs: improve installation instructions"
git commit -m "test: add repository validation tests"
```

---

## 9. AI-Assisted Contributions

GitSight permits responsible AI-assisted development.

Contributors may use AI tools for:

- Understanding unfamiliar code.
- Brainstorming implementation approaches.
- Debugging and troubleshooting.
- Improving documentation.
- Generating test ideas.
- Reviewing code for potential issues.

However, contributors are responsible for everything they submit.

Please ensure that:

1. You understand the code you submit.
2. You verify AI-generated suggestions.
3. You test your implementation.
4. You do not submit unverified or copied code blindly.
5. You disclose substantial AI assistance when relevant.
6. You never share API keys, tokens or other secrets with AI tools.

AI tools should support learning and development, not replace understanding or responsibility.

---

## 10. Community Guidelines

We want GitSight to be a welcoming environment for everyone.

All contributors are expected to:

- Be respectful and professional.
- Communicate clearly.
- Welcome beginners.
- Accept constructive feedback.
- Avoid spam and unrelated submissions.
- Respect maintainers and other contributors.
- Participate in discussions constructively.

If you're stuck, feel free to ask questions in the relevant issue or project discussion.

---

## 🎯 A Note to First-Time Contributors

Your first open-source contribution doesn't have to be a huge feature.

It could be a small bug fix, an improved component, a test case or even better documentation.

What matters is learning, collaborating and making a meaningful improvement.

Every contribution counts!

---

## 🌟 Thank You!

Thank you for helping improve GitSight 2.0.

Together, let's make repository intelligence more accessible, insightful and useful to the developer community.

**Happy Coding! 🚀**

Maintained by [GANIKA V](https://github.com/ganikav21)
