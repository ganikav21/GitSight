
import { useEffect, useState, type FormEvent } from 'react'
import {
  Activity, ArrowUpRight, BarChart3, Bookmark, Check, Code2, GitCommit,
  GitFork, GitPullRequest, LayoutDashboard, Loader2, Search, Star, Trash2,
  Users, X, ExternalLink, TrendingUp, CircleDot, RefreshCw,
  ShieldCheck, AlertTriangle, Zap, Gauge, ShieldAlert, Link2,
} from 'lucide-react'

import RepositoryGrowthAnalysis from './RepositoryGrowthAnalysis'

import {
  BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

interface Owner {
  login: string
  avatar_url: string
}

interface Repository {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  stargazers_count: number
  forks_count: number
  open_issues_count: number
  watchers_count: number
  language: string | null
  updated_at: string
  created_at: string
  size: number
  owner: Owner
}

interface Commit {
  sha: string
  html_url: string
  commit: {
    message: string
    author: {
      name: string
      date: string
    } | null
  }
}

interface Contributor {
  login: string
  avatar_url: string
  contributions: number
}

interface WeeklyActivity {
  week: number
  total: number
}

interface GitHubSearchResponse {
  items: Repository[]
}
interface BackendHealthData {
  repository: string
  healthScore: number
  healthStatus: string
  breakdown: {
    commitActivity: {
      score: number
      maximum: number
      averageWeeklyCommits: number
    }
    issueResolution: {
      score: number
      maximum: number
      closedPercentage: number
    }
    pullRequestMerge: {
      score: number
      maximum: number
      mergePercentage: number
    }
    contributorActivity: {
      score: number
      maximum: number
      contributorsFetched: number
    }
  }
}

interface IssueAnalytics {
  totalIssues: number
  openIssues: number
  closedIssues: number
  openPercentage: number
  closedPercentage: number
}

interface PullRequestAnalytics {
  totalPullRequests: number
  openPullRequests: number
  closedPullRequests: number
  mergedPullRequests: number
  mergePercentage: number
  openPercentage: number
  closedPercentage: number
}


interface HealthMetric {
  label: string
  score: number
  weight: number
  description: string
}

interface RiskMetric {
  label: string
  risk: number
  weight: number
  description: string
}

type Page = 'dashboard' | 'bookmarks' | 'compare'

const API = 'https://api.github.com'
const BACKEND_API = 'http://localhost:5000/api'

const LANGUAGE_COLORS = [
  '#818cf8', '#22d3ee', '#34d399', '#fbbf24', '#f472b6',
  '#a78bfa', '#fb923c', '#60a5fa', '#f87171', '#a3e635',
]

const formatNumber = (value: number): string =>
  new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)

const formatDate = (date: string): string => {
  if (!date) return 'Unknown'

  return new Date(date).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const getDaysAgo = (date: string): number => {
  const timestamp = new Date(date).getTime()

  if (!Number.isFinite(timestamp)) return 9999

  return Math.max(
    0,
    Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24)),
  )
}

const getRecencyScore = (days: number): number => {
  if (days <= 7) return 100
  if (days <= 30) return 85
  if (days <= 90) return 65
  if (days <= 180) return 45
  if (days <= 365) return 30
  return 15
}

const getHealthStatus = (score: number) => {
  if (score >= 85) {
    return {
      label: 'Excellent',
      description: 'Strong repository health signals.',
      color: '#34d399',
    }
  }

  if (score >= 70) {
    return {
      label: 'Healthy',
      description: 'The repository shows positive health signals.',
      color: '#22d3ee',
    }
  }

  if (score >= 50) {
    return {
      label: 'Moderate',
      description: 'Some areas could benefit from attention.',
      color: '#fbbf24',
    }
  }

  return {
    label: 'Needs Attention',
    description: 'Several repository health signals need monitoring.',
    color: '#fb7185',
  }
}

/* =========================================================
   UNIVERSAL REPOSITORY INPUT VALIDATION
========================================================= */

const normalizeRepositoryInput = (input: string): string => {
  let value = input.trim()

  if (!value) {
    throw new Error('Please enter a GitHub repository URL or owner/repository.')
  }

  // Accept complete GitHub URLs.
  if (/^https?:\/\//i.test(value)) {
    let parsedUrl: URL

    try {
      parsedUrl = new URL(value)
    } catch {
      throw new Error('Please enter a valid GitHub repository URL.')
    }

    if (
      parsedUrl.hostname.toLowerCase() !== 'github.com' &&
      parsedUrl.hostname.toLowerCase() !== 'www.github.com'
    ) {
      throw new Error('Please enter a URL from github.com.')
    }

    value = parsedUrl.pathname
  } else {
    // Also accept github.com/owner/repository without https.
    value = value.replace(/^www\.github\.com\//i, '')
    value = value.replace(/^github\.com\//i, '')
  }

  value = value
    .replace(/^\/+|\/+$/g, '')
    .replace(/\.git$/i, '')

  const parts = value.split('/').filter(Boolean)

  if (parts.length !== 2) {
    throw new Error(
      'Invalid format. Enter owner/repository or a GitHub repository URL.',
    )
  }

  const [owner, repository] = parts

  const validName = /^[a-zA-Z0-9_.-]+$/

  if (!validName.test(owner) || !validName.test(repository)) {
    throw new Error('The repository owner or name contains invalid characters.')
  }

  return `${owner}/${repository}`
}

/* =========================================================
   HEALTH SCORE CALCULATIONS
========================================================= */

const calculateHealthMetrics = (
  repo: Repository,
  commits: Commit[],
  contributors: Contributor[],
): HealthMetric[] => {
  const latestCommitDate = commits.find(
    commit => commit.commit.author?.date,
  )?.commit.author?.date

  const commitRecency = latestCommitDate
    ? getRecencyScore(getDaysAgo(latestCommitDate))
    : 25

  const commitPresence = Math.min(commits.length / 8, 1) * 100

  const developmentScore = Math.round(
    commitRecency * 0.7 + commitPresence * 0.3,
  )

  const starScore = Math.min(
    100,
    (Math.log10(repo.stargazers_count + 1) / 5) * 100,
  )

  const forkScore = Math.min(
    100,
    (Math.log10(repo.forks_count + 1) / 3) * 100,
  )

  const contributorScore = Math.min(
    100,
    (contributors.length / 5) * 100,
  )

  const communityScore = Math.round(
    starScore * 0.4 +
    forkScore * 0.3 +
    contributorScore * 0.3,
  )

  const openIssues = repo.open_issues_count

  let issueScore = 100

  if (openIssues > 250) issueScore = 25
  else if (openIssues > 100) issueScore = 40
  else if (openIssues > 50) issueScore = 55
  else if (openIssues > 20) issueScore = 70
  else if (openIssues > 5) issueScore = 85

  const maintenanceScore = getRecencyScore(
    getDaysAgo(repo.updated_at),
  )

  return [
    {
      label: 'Development Activity',
      score: developmentScore,
      weight: 30,
      description: 'Recent commit recency and available commit signals.',
    },
    {
      label: 'Community Engagement',
      score: communityScore,
      weight: 20,
      description: 'Stars, forks and retrieved contributor information.',
    },
    {
      label: 'Issue Management',
      score: issueScore,
      weight: 25,
      description: 'Open-issue backlog indicator.',
    },
    {
      label: 'Project Maintenance',
      score: maintenanceScore,
      weight: 25,
      description: 'Recency of the repository update timestamp.',
    },
  ]
}

const getRecommendations = (metrics: HealthMetric[]): string[] => {
  const recommendations: string[] = []

  if (metrics[0].score >= 75) {
    recommendations.push('Recent development activity looks strong.')
  } else {
    recommendations.push('Monitor recent commits and development activity.')
  }

  if (metrics[1].score >= 70) {
    recommendations.push('The repository shows encouraging community engagement.')
  } else {
    recommendations.push('Community engagement could be strengthened.')
  }

  if (metrics[2].score < 70) {
    recommendations.push('Review the open-issue backlog and prioritize maintenance.')
  } else {
    recommendations.push('The open-issue count is relatively manageable.')
  }

  if (metrics[3].score >= 75) {
    recommendations.push('The repository has been updated recently.')
  } else {
    recommendations.push('Check whether the project is still actively maintained.')
  }

  return recommendations
}

/* =========================================================
   RISK ANALYSIS
========================================================= */

const getRiskLevel = (score: number) => {
  if (score < 30) {
    return {
      label: 'Low Risk',
      description: 'No major maintenance warning signals detected.',
      color: '#34d399',
    }
  }

  if (score < 55) {
    return {
      label: 'Moderate Risk',
      description: 'Some repository maintenance signals need monitoring.',
      color: '#fbbf24',
    }
  }

  if (score < 75) {
    return {
      label: 'High Risk',
      description: 'Several maintenance warning signals were detected.',
      color: '#fb923c',
    }
  }

  return {
    label: 'Critical Risk',
    description: 'Strong warning signals suggest possible maintenance challenges.',
    color: '#fb7185',
  }
}

const calculateRiskMetrics = (
  repo: Repository,
  commits: Commit[],
  contributors: Contributor[],
): RiskMetric[] => {
  const issues = repo.open_issues_count
  let issueRisk = 10

  if (issues > 250) issueRisk = 95
  else if (issues > 100) issueRisk = 80
  else if (issues > 50) issueRisk = 65
  else if (issues > 20) issueRisk = 45
  else if (issues > 5) issueRisk = 25

  const updateDays = getDaysAgo(repo.updated_at)
  let inactivityRisk = 10

  if (updateDays > 365) inactivityRisk = 95
  else if (updateDays > 180) inactivityRisk = 80
  else if (updateDays > 90) inactivityRisk = 60
  else if (updateDays > 30) inactivityRisk = 35

  let contributorRisk = 50

  if (contributors.length > 0) {
    const totalContributions = contributors.reduce(
      (sum, person) => sum + person.contributions,
      0,
    )

    const topContributor = Math.max(
      ...contributors.map(person => person.contributions),
    )

    const concentration = totalContributions > 0
      ? (topContributor / totalContributions) * 100
      : 0

    if (contributors.length === 1) contributorRisk = 85
    else if (concentration >= 85) contributorRisk = 95
    else if (concentration >= 70) contributorRisk = 75
    else if (concentration >= 50) contributorRisk = 55
    else if (concentration >= 30) contributorRisk = 35
    else contributorRisk = 15
  }

  const latestCommit = commits.find(
    commit => commit.commit.author?.date,
  )?.commit.author?.date

  let commitRisk = 50

  if (latestCommit) {
    const days = getDaysAgo(latestCommit)

    if (days <= 30) commitRisk = 10
    else if (days <= 90) commitRisk = 30
    else if (days <= 180) commitRisk = 55
    else if (days <= 365) commitRisk = 75
    else commitRisk = 95
  }

  return [
    {
      label: 'Issue Backlog Risk',
      risk: issueRisk,
      weight: 35,
      description: `${formatNumber(issues)} open issues reported by GitHub.`,
    },
    {
      label: 'Repository Inactivity',
      risk: inactivityRisk,
      weight: 30,
      description: updateDays > 365
        ? 'Repository has not been updated for over a year.'
        : `Last repository update was ${updateDays} days ago.`,
    },
    {
      label: 'Contributor Dependency',
      risk: contributorRisk,
      weight: 20,
      description: contributors.length
        ? `Based on the contribution distribution of ${contributors.length} retrieved contributors.`
        : 'Contributor data is unavailable.',
    },
    {
      label: 'Commit Inactivity',
      risk: commitRisk,
      weight: 15,
      description: latestCommit
        ? `Latest retrieved commit: ${getDaysAgo(latestCommit)} days ago.`
        : 'Recent commit information is unavailable.',
    },
  ]
}

const getRiskRecommendations = (metrics: RiskMetric[]): string[] => {
  const recommendations: string[] = []

  if (metrics[0].risk >= 60) {
    recommendations.push('Investigate the open-issue backlog and prioritize issue triaging.')
  } else {
    recommendations.push('The current open-issue count does not indicate a major backlog warning.')
  }

  if (metrics[1].risk >= 60) {
    recommendations.push('Check project maintenance status and consider scheduling an update.')
  } else {
    recommendations.push('Recent repository updates indicate ongoing maintenance activity.')
  }

  if (metrics[2].risk >= 60) {
    recommendations.push('Encourage more contributors to reduce dependency on a small contributor group.')
  } else {
    recommendations.push('The retrieved contributor sample does not show strong concentration.')
  }

  if (metrics[3].risk >= 60) {
    recommendations.push('Review the recent commit history to understand the development slowdown.')
  } else {
    recommendations.push('Recent commit activity does not indicate a major inactivity warning.')
  }

  return recommendations
}

/* =========================================================
   RISK ANALYSIS COMPONENT
========================================================= */

function RepositoryRiskAnalysis({
  repo,
  commits,
  contributors,
  loading,
}: {
  repo: Repository
  commits: Commit[]
  contributors: Contributor[]
  loading: boolean
}) {
  const metrics = calculateRiskMetrics(repo, commits, contributors)

  const overallRisk = Math.round(
    metrics.reduce(
      (total, metric) => total + metric.risk * metric.weight,
      0,
    ) / 100,
  )

  const status = getRiskLevel(overallRisk)
  const recommendations = getRiskRecommendations(metrics)

  const circumference = 2 * Math.PI * 65
  const progress = (overallRisk / 100) * circumference

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-red-400/20 bg-gradient-to-br from-[#211625] via-[#171827] to-[#1b2037] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-300">
            <ShieldAlert size={21} />
            <span className="text-xs font-semibold uppercase tracking-[2px]">
              GitSight Risk Intelligence
            </span>
          </div>

          <h3 className="mt-3 text-2xl font-bold">
            Repository Risk Analysis
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Identify possible maintenance and contributor dependency risks.
          </p>
        </div>

        <span
          className="rounded-full border px-4 py-2 text-xs font-semibold"
          style={{
            color: status.color,
            borderColor: `${status.color}55`,
            backgroundColor: `${status.color}15`,
          }}
        >
          {status.label}
        </span>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-slate-400">
          <Loader2 className="animate-spin text-rose-400" size={22} />
          Evaluating repository risks...
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-[#0b1426]/70 p-7">
              <div className="relative flex h-44 w-44 items-center justify-center">
                <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full -rotate-90">
                  <circle cx="80" cy="80" r="65" stroke="#334155" strokeWidth="10" fill="none" />
                  <circle
                    cx="80"
                    cy="80"
                    r="65"
                    stroke={status.color}
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={`${progress} ${circumference}`}
                    className="transition-all duration-1000"
                  />
                </svg>

                <div className="text-center">
                  <p className="text-5xl font-bold">{overallRisk}</p>
                  <p className="mt-1 text-xs uppercase tracking-[2px] text-slate-500">
                    Risk out of 100
                  </p>
                </div>
              </div>

              <h4 className="mt-4 text-xl font-bold" style={{ color: status.color }}>
                {status.label}
              </h4>

              <p className="mt-2 text-center text-xs text-slate-400">
                {status.description}
              </p>

              <p className="mt-4 text-center text-[10px] text-slate-500">
                Higher score = more warning signals
              </p>
            </div>

            <div>
              <h4 className="mb-5 flex items-center gap-2 font-semibold">
                <Gauge size={19} className="text-rose-400" />
                Maintenance Risk Indicators
              </h4>

              <div className="space-y-6">
                {metrics.map(metric => {
                  const color =
                    metric.risk >= 75 ? '#fb7185'
                      : metric.risk >= 55 ? '#fb923c'
                        : metric.risk >= 30 ? '#fbbf24'
                          : '#34d399'

                  return (
                    <div key={metric.label}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium">{metric.label}</p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            Weight: {metric.weight}%
                          </p>
                        </div>

                        <span className="text-sm font-bold" style={{ color }}>
                          {metric.risk}/100
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-700">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{
                            width: `${metric.risk}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>

                      <p className="mt-1.5 text-[10px] text-slate-500">
                        {metric.description}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-white/5 bg-[#0b1426]/70 p-5">
            <h4 className="flex items-center gap-2 font-semibold">
              <Zap size={19} className="text-yellow-400" />
              Maintenance Recommendations
            </h4>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-3">
                  {metrics[index].risk >= 60 ? (
                    <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-400" />
                  ) : (
                    <Check size={17} className="mt-0.5 shrink-0 text-emerald-400" />
                  )}

                  <p className="text-xs leading-5 text-slate-300">
                    {recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-rose-400/10 bg-rose-400/5 p-4">
            <p className="text-[11px] leading-5 text-slate-400">
              <strong className="text-rose-300">Risk methodology:</strong>{' '}
              This is a GitSight-defined heuristic, not an official GitHub risk rating.
              Contributor dependency is estimated from up to 100 retrieved contributors.
              GitHub's open issue count can include pull requests. These are warning
              signals, not proof of poor project maintenance.
            </p>
          </div>
        </>
      )}
    </div>
  )
}

/* =========================================================
   SHARED COMPONENTS
========================================================= */

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.'

const fetchGitHub = async <T,>(url: string): Promise<T> => {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
    },
  })

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error(
        'GitHub API rate limit reached. Please wait and try again.',
      )
    }

    if (response.status === 404) {
      throw new Error(
        'Repository not found. Check the owner and repository name.',
      )
    }

    if (response.status === 451) {
      throw new Error('This repository is unavailable due to legal restrictions.')
    }

    throw new Error(`GitHub API error: ${response.status}`)
  }

  return response.json() as Promise<T>
}
const fetchBackend = async <T,>(path: string): Promise<T> => {
  const response = await fetch(`${BACKEND_API}${path}`)
  const result = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `Backend request failed: ${response.status}`,
    )
  }

  return result.data as T
}
interface StatCardProps {
  title: string
  value: string
  subtitle: string
  icon: typeof Star
}

function StatCard({ title, value, subtitle, icon: Icon }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-indigo-400/40">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className="rounded-xl bg-indigo-500/10 p-2">
          <Icon size={19} className="text-indigo-400" />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-white">{value}</h2>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}

interface RepositoryCardProps {
  repo: Repository
  isBookmarked: boolean
  onBookmark: (repo: Repository) => void
  onSelect: (repo: Repository) => void
}

function RepositoryCard({
  repo,
  isBookmarked,
  onBookmark,
  onSelect,
}: RepositoryCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-indigo-400/40">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={repo.owner.avatar_url}
            alt={repo.owner.login}
            className="h-11 w-11 rounded-xl"
          />

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-white">{repo.name}</h3>
            <p className="truncate text-xs text-slate-500">{repo.owner.login}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onBookmark(repo)}
          aria-label={isBookmarked
            ? `Remove ${repo.full_name} from bookmarks`
            : `Bookmark ${repo.full_name}`}
          aria-pressed={isBookmarked}
          title={isBookmarked ? 'Remove from bookmarks' : 'Add to bookmarks'}
          className={`rounded-lg p-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
            isBookmarked
              ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20'
              : 'text-slate-400 hover:bg-white/10 hover:text-indigo-400'
          }`}
        >
          <Bookmark
            size={18}
            fill={isBookmarked ? 'currentColor' : 'none'}
            className={isBookmarked ? 'text-indigo-400' : 'text-slate-400'}
          />
        </button>
      </div>

      <p className="mt-4 min-h-[42px] text-sm leading-6 text-slate-400">
        {repo.description || 'No description available.'}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <Star size={14} className="text-yellow-400" />
          {formatNumber(repo.stargazers_count)}
        </span>

        <span className="flex items-center gap-1">
          <GitFork size={14} />
          {formatNumber(repo.forks_count)}
        </span>

        <span className="flex items-center gap-1">
          <CircleDot size={14} />
          {formatNumber(repo.open_issues_count)}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <span className="text-xs text-indigo-300">
          {repo.language || 'Unknown language'}
        </span>

        <button
          onClick={() => onSelect(repo)}
          className="flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
        >
          View insights
          <ArrowUpRight size={14} />
        </button>
      </div>
    </div>
  )
}

/* =========================================================
   REPOSITORY HEALTH SCORE
========================================================= */
function HealthScore({
  repo,
}: {
  repo: Repository
}) {
  const [healthData, setHealthData] = useState<BackendHealthData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadHealthScore = async () => {
      setLoading(true)
      setError('')
      setHealthData(null)

      try {
        const [owner, repository] = repo.full_name.split('/')

        const data = await fetchBackend<BackendHealthData>(
          `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/health`,
        )

        if (!cancelled) {
          setHealthData(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err))
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadHealthScore()

    return () => {
      cancelled = true
    }
  }, [repo.full_name])

  const statusColors: Record<string, string> = {
    Excellent: '#34d399',
    Good: '#22d3ee',
    Moderate: '#fbbf24',
    'Needs Improvement': '#fb7185',
  }

  const statusColor = healthData
    ? statusColors[healthData.healthStatus] || '#818cf8'
    : '#818cf8'

  const metrics = healthData
    ? [
        {
          label: 'Commit Activity',
          score: healthData.breakdown.commitActivity.score,
          maximum: healthData.breakdown.commitActivity.maximum,
          description: `Average ${healthData.breakdown.commitActivity.averageWeeklyCommits.toFixed(2)} commits per week.`,
        },
        {
          label: 'Issue Resolution',
          score: healthData.breakdown.issueResolution.score,
          maximum: healthData.breakdown.issueResolution.maximum,
          description: `${healthData.breakdown.issueResolution.closedPercentage}% of issues are closed.`,
        },
        {
          label: 'Pull Request Merge',
          score: healthData.breakdown.pullRequestMerge.score,
          maximum: healthData.breakdown.pullRequestMerge.maximum,
          description: `${healthData.breakdown.pullRequestMerge.mergePercentage}% of pull requests are merged.`,
        },
        {
          label: 'Contributor Activity',
          score: healthData.breakdown.contributorActivity.score,
          maximum: healthData.breakdown.contributorActivity.maximum,
          description: `${healthData.breakdown.contributorActivity.contributorsFetched} contributors retrieved.`,
        },
      ]
    : []

  const recommendations = healthData
    ? [
        healthData.breakdown.commitActivity.score >= 20
          ? 'Commit activity indicates consistent development.'
          : 'Encourage more frequent development and commits.',

        healthData.breakdown.issueResolution.closedPercentage >= 70
          ? 'Issue resolution performance looks encouraging.'
          : 'Prioritize reviewing and resolving open issues.',

        healthData.breakdown.pullRequestMerge.mergePercentage >= 60
          ? 'Pull request merge activity is encouraging.'
          : 'Review pending pull requests and improve code review workflows.',

        healthData.breakdown.contributorActivity.contributorsFetched >= 10
          ? 'The repository has a healthy retrieved contributor sample.'
          : 'Encourage more developers to contribute to the project.',
      ]
    : []

  const circumference = 2 * Math.PI * 65

  const overallScore = healthData?.healthScore ?? 0
  const progress = (overallScore / 100) * circumference

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-[#111c30] via-[#111827] to-[#172044] p-5 sm:p-7">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-300">
            <ShieldCheck size={21} />
            <span className="text-xs font-semibold uppercase tracking-[2px]">
              GitSight Intelligence
            </span>
          </div>

          <h3 className="mt-3 text-2xl font-bold">
            Repository Health Score
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Backend-powered repository health evaluation.
          </p>
        </div>

        {healthData && (
          <span
            className="rounded-full border px-4 py-2 text-xs font-semibold"
            style={{
              color: statusColor,
              borderColor: `${statusColor}55`,
              backgroundColor: `${statusColor}15`,
            }}
          >
            {healthData.healthStatus}
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-slate-400">
          <Loader2 className="animate-spin text-indigo-400" size={22} />
          Fetching backend health analysis...
        </div>
      ) : error ? (
        <div className="mt-6 rounded-xl border border-red-400/20 bg-red-400/10 p-5">
          <div className="flex items-center gap-2 text-red-300">
            <AlertTriangle size={19} />
            <span className="font-semibold">Health analysis failed</span>
          </div>

          <p className="mt-2 text-sm text-slate-300">{error}</p>
        </div>
      ) : healthData ? (
        <>
          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-2">

            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-[#0b1426]/70 p-7">

              <div className="relative flex h-44 w-44 items-center justify-center">

                <svg
                  viewBox="0 0 160 160"
                  className="absolute inset-0 h-full w-full -rotate-90"
                >
                  <circle
                    cx="80"
                    cy="80"
                    r="65"
                    stroke="#334155"
                    strokeWidth="10"
                    fill="none"
                  />

                  <circle
                    cx="80"
                    cy="80"
                    r="65"
                    stroke={statusColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={`${progress} ${circumference}`}
                    className="transition-all duration-1000"
                  />
                </svg>

                <div className="text-center">
                  <p className="text-5xl font-bold">
                    {overallScore}
                  </p>

                  <p className="mt-1 text-xs uppercase tracking-[2px] text-slate-500">
                    Out of 100
                  </p>
                </div>
              </div>

              <h4
                className="mt-4 text-xl font-bold"
                style={{ color: statusColor }}
              >
                {healthData.healthStatus}
              </h4>

              <p className="mt-2 text-center text-xs text-slate-400">
                Backend-calculated repository health score.
              </p>
            </div>

            <div>
              <h4 className="mb-5 flex items-center gap-2 font-semibold">
                <Gauge size={19} className="text-indigo-400" />
                Health Breakdown
              </h4>

              <div className="space-y-6">

                {metrics.map(metric => {
                  const percentage =
                    metric.maximum > 0
                      ? (metric.score / metric.maximum) * 100
                      : 0

                  return (
                    <div key={metric.label}>

                      <div className="mb-2 flex items-center justify-between gap-3">

                        <div>
                          <p className="text-sm font-medium">
                            {metric.label}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-500">
                            Maximum: {metric.maximum} points
                          </p>
                        </div>

                        <span className="text-sm font-bold text-indigo-300">
                          {metric.score.toFixed(2)}/{metric.maximum}
                        </span>

                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-700">
                        <div
                          className="h-full rounded-full bg-indigo-400 transition-all duration-1000"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>

                      <p className="mt-1.5 text-[10px] text-slate-500">
                        {metric.description}
                      </p>

                    </div>
                  )
                })}

              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-white/5 bg-[#0b1426]/70 p-5">

            <h4 className="flex items-center gap-2 font-semibold">
              <Zap size={19} className="text-yellow-400" />
              GitSight Recommendations
            </h4>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

              {recommendations.map((recommendation, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-3"
                >
                  {metrics[index].score / metrics[index].maximum >= 0.7 ? (
                    <Check
                      size={17}
                      className="mt-0.5 shrink-0 text-emerald-400"
                    />
                  ) : (
                    <AlertTriangle
                      size={17}
                      className="mt-0.5 shrink-0 text-amber-400"
                    />
                  )}

                  <p className="text-xs leading-5 text-slate-300">
                    {recommendation}
                  </p>
                </div>
              ))}

            </div>
          </div>

          <div className="mt-5 rounded-xl border border-amber-400/10 bg-amber-400/5 p-4">
            <p className="text-[11px] leading-5 text-slate-400">
              <strong className="text-amber-300">
                Scoring methodology:
              </strong>{' '}
              This score is calculated by GitSight using commit activity,
              issue resolution, pull request merge activity and retrieved
              contributor data. It is a project-defined heuristic,
              not an official GitHub rating.
            </p>
          </div>
        </>
      ) : null}
    </div>
  )
}
 

/* =========================================================
   MAIN APPLICATION
========================================================= */

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')

  const [query, setQuery] = useState('')
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // UNIVERSAL REPOSITORY ANALYZER STATE

  const [directRepoInput, setDirectRepoInput] = useState('')
  const [directRepoLoading, setDirectRepoLoading] = useState(false)
  const [directRepoError, setDirectRepoError] = useState('')

  const [bookmarks, setBookmarks] = useState<Repository[]>(() => {
    try {
      const saved = localStorage.getItem('gitsight-bookmarks')
      return saved ? (JSON.parse(saved) as Repository[]) : []
    } catch {
      return []
    }
  })
  const [bookmarkNotice, setBookmarkNotice] = useState<{
    kind: 'added' | 'removed' | 'cleared'
    message: string
  } | null>(null)

  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null)

  const [commits, setCommits] = useState<Commit[]>([])
  const [contributors, setContributors] = useState<Contributor[]>([])
  const [weeklyActivity, setWeeklyActivity] = useState<WeeklyActivity[]>([])
  const [issueAnalytics, setIssueAnalytics] = useState<IssueAnalytics | null>(null)
const [pullRequestAnalytics, setPullRequestAnalytics] =
  useState<PullRequestAnalytics | null>(null)

const [analyticsLoading, setAnalyticsLoading] = useState(false)
const [analyticsError, setAnalyticsError] = useState('')
  const [activityLoading, setActivityLoading] = useState(false)
  const [activityError, setActivityError] = useState('')

  const [languages, setLanguages] = useState<Record<string, number>>({})
  const [languageLoading, setLanguageLoading] = useState(false)
  const [languageError, setLanguageError] = useState('')

  const [compareOne, setCompareOne] = useState('')
  const [compareTwo, setCompareTwo] = useState('')
  const [comparison, setComparison] = useState<Repository[] | null>(null)
  const [compareLoading, setCompareLoading] = useState(false)
  const [compareError, setCompareError] = useState('')

  useEffect(() => {
    localStorage.setItem('gitsight-bookmarks', JSON.stringify(bookmarks))
  }, [bookmarks])

  useEffect(() => {
    if (!bookmarkNotice) return

    const timeout = window.setTimeout(() => setBookmarkNotice(null), 2800)
    return () => window.clearTimeout(timeout)
  }, [bookmarkNotice])

  const toggleBookmark = (repo: Repository) => {
    const currentlyBookmarked = bookmarks.some(item => item.id === repo.id)

    setBookmarks(previous =>
      previous.some(item => item.id === repo.id)
        ? previous.filter(item => item.id !== repo.id)
        : [...previous, repo],
    )

    setBookmarkNotice(
      currentlyBookmarked
        ? {
            kind: 'removed',
            message: `${repo.full_name} removed from bookmarks`,
          }
        : {
            kind: 'added',
            message: `${repo.full_name} added to bookmarks`,
          },
    )
  }

  const isBookmarked = (repo: Repository) =>
    bookmarks.some(item => item.id === repo.id)

  /* =========================================================
     SEARCH REPOSITORIES
  ========================================================= */
  const searchRepositories = async (
  event?: FormEvent<HTMLFormElement>,
) => {
  event?.preventDefault()

  if (!query.trim()) {
    setError('Enter a repository name or keyword to search.')
    return
  }

  setLoading(true)
  setError('')
  setSelectedRepo(null)

  try {
    const data = await fetchBackend<GitHubSearchResponse>(
      `/repositories/search?q=${encodeURIComponent(query)}&page=1&per_page=12`,
    )

    setRepositories(data.items)
    setPage('dashboard')

    if (!data.items.length) {
      setError('No repositories found. Try another search.')
    }
  } catch (err) {
    setError(getErrorMessage(err))
  } finally {
    setLoading(false)
  }
}


  /* =========================================================
     LOAD REPOSITORY INSIGHTS
  ========================================================= */
const analyzeDirectRepository = async (
  event: FormEvent<HTMLFormElement>,
) => {
  event.preventDefault()

  const input = directRepoInput.trim()

  if (!input) {
    setDirectRepoError('Please enter a GitHub repository URL or name.')
    return
  }

  setDirectRepoLoading(true)
  setDirectRepoError('')

  try {
    let repoPath = input

    if (input.includes('github.com')) {
      const url = new URL(
        input.startsWith('http') ? input : `https://${input}`,
      )

      if (url.hostname !== 'github.com') {
        throw new Error('Please enter a valid GitHub repository URL.')
      }

      repoPath = url.pathname
    }

    repoPath = repoPath.replace(/^\/+|\/+$/g, '').replace(/\.git$/, '')

    const parts = repoPath.split('/')

    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      throw new Error('Enter a valid repository name, e.g. facebook/react')
    }

    const [owner, repository] = parts

    const repo = await fetchGitHub<Repository>(
      `${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
    )

    await loadRepositoryInsights(repo)
  } catch (err) {
    setDirectRepoError(getErrorMessage(err))
  } finally {
    setDirectRepoLoading(false)
  }
}
  const loadRepositoryInsights = async (repo: Repository) => {
  setSelectedRepo(repo)
  setPage('dashboard')

  setActivityLoading(true)
  setActivityError('')

  setLanguageLoading(true)
  setLanguageError('')

  setAnalyticsLoading(true)
  setAnalyticsError('')

  setCommits([])
  setContributors([])
  setWeeklyActivity([])
  setLanguages({})
  setIssueAnalytics(null)
  setPullRequestAnalytics(null)

  const [owner, repository] = repo.full_name.split('/')

  // Fetch programming languages
  const languagePromise = fetchGitHub<Record<string, number>>(
    `${API}/repos/${repo.full_name}/languages`,
  )
    .then(setLanguages)
    .catch(err => setLanguageError(getErrorMessage(err)))
    .finally(() => setLanguageLoading(false))

  // Fetch recent commits
  const commitPromise = fetchGitHub<Commit[]>(
    `${API}/repos/${repo.full_name}/commits?per_page=8`,
  )
    .then(setCommits)
    .catch(err => setActivityError(getErrorMessage(err)))

  // Fetch contributors
  const contributorPromise = fetchGitHub<Contributor[]>(
    `${API}/repos/${repo.full_name}/contributors?per_page=100`,
  )
    .then(setContributors)
    .catch(err => setActivityError(getErrorMessage(err)))

  // Fetch weekly commit activity
  const activityPromise = fetchGitHub<WeeklyActivity[]>(
    `${API}/repos/${repo.full_name}/stats/commit_activity`,
  )
    .then(data => {
      setWeeklyActivity(
        data.slice(-12).map(item => ({
          week: item.week,
          total: item.total,
        })),
      )
    })
    .catch(() => {
      setWeeklyActivity([])
    })

  // Fetch issue analytics from backend
  const issuePromise = fetchBackend<IssueAnalytics>(
    `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/issues/analytics`,
  )
    .then(setIssueAnalytics)
    .catch(err => setAnalyticsError(getErrorMessage(err)))

  // Fetch pull request analytics from backend
  const pullRequestPromise = fetchBackend<PullRequestAnalytics>(
    `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/pulls/analytics`,
  )
    .then(setPullRequestAnalytics)
    .catch(err => setAnalyticsError(getErrorMessage(err)))

  await Promise.all([
    languagePromise,
    commitPromise,
    contributorPromise,
    activityPromise,
    issuePromise,
    pullRequestPromise,
  ])

  setActivityLoading(false)
  setAnalyticsLoading(false)
}
  
  /* =========================================================
     REPOSITORY COMPARISON
  ========================================================= */

  const compareRepositories = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    if (!compareOne.trim() || !compareTwo.trim()) {
      setCompareError('Enter both repository names.')
      return
    }

    setCompareLoading(true)
    setCompareError('')
    setComparison(null)

    const normalize = (value: string) =>
      normalizeRepositoryInput(value)

    try {
      const [firstName, secondName] = [
        normalize(compareOne),
        normalize(compareTwo),
      ]

      const [first, second] = await Promise.all([
        fetchGitHub<Repository>(`${API}/repos/${firstName}`),
        fetchGitHub<Repository>(`${API}/repos/${secondName}`),
      ])

      setComparison([first, second])
    } catch (err) {
      setCompareError(
        `${getErrorMessage(err)} Use owner/repository or a GitHub repository URL.`,
      )
    } finally {
      setCompareLoading(false)
    }
  }

  /* =========================================================
     DASHBOARD DATA
  ========================================================= */

  const totalStars = repositories.reduce(
    (total, repo) => total + repo.stargazers_count,
    0,
  )

  const totalForks = repositories.reduce(
    (total, repo) => total + repo.forks_count,
    0,
  )

  const totalIssues = repositories.reduce(
    (total, repo) => total + repo.open_issues_count,
    0,
  )

  const chartData = repositories.slice(0, 7).map(repo => ({
    name: repo.name.length > 13
      ? `${repo.name.slice(0, 13)}...`
      : repo.name,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
  }))

  const languageData = Object.entries(languages)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: 0,
    }))
    .sort((a, b) => b.bytes - a.bytes)

  const totalLanguageBytes = languageData.reduce(
    (sum, item) => sum + item.bytes,
    0,
  )

  languageData.forEach(item => {
    item.percentage = totalLanguageBytes
      ? (item.bytes / totalLanguageBytes) * 100
      : 0
  })

  const navigation = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bookmarks' as Page, label: 'Bookmarks', icon: Bookmark },
    { id: 'compare' as Page, label: 'Compare', icon: GitPullRequest },
  ]

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="min-h-screen bg-[#080d1a] text-white">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}

        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0b1220] p-6 md:flex md:flex-col">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2.5">
              <Code2 size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">GitSight</h1>
              <p className="text-[10px] uppercase tracking-[2px] text-slate-500">
                Repository intelligence
              </p>
            </div>
          </div>

          <div className="mt-12">
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[2px] text-slate-500">
              Workspace
            </p>

            <nav className="space-y-2">
              {navigation.map(item => {
                const Icon = item.icon

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setPage(item.id)
                      setSelectedRepo(null)
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                      page === item.id
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}

                    {item.id === 'bookmarks' && bookmarks.length > 0 && (
                      <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-xs">
                        {bookmarks.length}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="mt-auto rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-4">
            <div className="flex items-center gap-2 text-indigo-300">
              <Activity size={17} />
              <span className="text-sm font-semibold">GitSight Insights</span>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-400">
              Explore GitHub repositories, understand project activity
              and compare development metrics.
            </p>
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">

          {/* HEADER */}

          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[2px] text-indigo-400">
                GitHub intelligence platform
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {page === 'dashboard'
                  ? 'Repository Dashboard'
                  : page === 'bookmarks'
                    ? 'Saved Repositories'
                    : 'Repository Comparison'}
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Discover. Analyze. Compare.
              </p>
            </div>

            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5"
            >
              GitHub
              <ExternalLink size={15} />
            </a>
          </header>

          {/* DASHBOARD */}

          {page === 'dashboard' && (
            <>
              {/* SEARCH REPOSITORIES */}

              <form
                onSubmit={searchRepositories}
                className="mb-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900 p-3 sm:flex-row"
              >
                <div className="flex flex-1 items-center gap-3 px-3">
                  <Search size={20} className="shrink-0 text-slate-500" />

                  <input
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    placeholder="Search GitHub repositories... e.g. machine learning"
                    className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-slate-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
                >
                  {loading
                    ? <Loader2 size={17} className="animate-spin" />
                    : <Search size={17} />}

                  {loading ? 'Searching...' : 'Search'}
                </button>
              </form>

              {/* NEW: UNIVERSAL REPOSITORY ANALYZER */}

              <section className="mb-8 overflow-hidden rounded-2xl border border-indigo-400/30 bg-gradient-to-br from-[#182345] via-[#111c30] to-[#111827] p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-cyan-300">
                      <Link2 size={20} />
                      <span className="text-xs font-bold uppercase tracking-[2px]">
                        Universal Repository Analyzer
                      </span>
                    </div>

                    <h2 className="mt-3 text-xl font-bold sm:text-2xl">
                      Analyze any public GitHub repository
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                      You are not restricted to search results anymore.
                      Paste any public GitHub repository URL or enter its
                      owner/repository name to generate a complete analysis.
                    </p>
                  </div>

                  <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-3">
                    <Code2 size={25} className="text-cyan-300" />
                  </div>
                </div>

                <form
                  onSubmit={analyzeDirectRepository}
                  className="mt-6"
                >
                  <label className="mb-2 block text-xs font-medium text-slate-300">
                    GitHub repository URL or name
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="flex flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#080d1a]/80 px-4">
                      <Link2 size={18} className="shrink-0 text-slate-500" />

                      <input
                        value={directRepoInput}
                        onChange={event => {
                          setDirectRepoInput(event.target.value)
                          setDirectRepoError('')
                        }}
                        placeholder="https://github.com/facebook/react"
                        className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={directRepoLoading}
                      className="flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {directRepoLoading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Activity size={18} />
                          Analyze Repository
                        </>
                      )}
                    </button>
                  </div>

                  {directRepoError && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                      <AlertTriangle size={17} className="mt-0.5 shrink-0" />
                      <p>{directRepoError}</p>
                    </div>
                  )}
                </form>

                <div className="mt-5">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Try an example
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {[
                      'facebook/react',
                      'tensorflow/tensorflow',
                      'microsoft/vscode',
                      'vercel/next.js',
                    ].map(example => (
                      <button
                        key={example}
                        type="button"
                        onClick={() => {
                          setDirectRepoInput(example)
                          setDirectRepoError('')
                        }}
                        className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-[11px] text-slate-500">
                  <ShieldCheck size={14} className="text-emerald-400" />
                  Supports publicly accessible GitHub repositories.
                </div>
              </section>

              {/* GENERAL ERROR */}

              {error && (
                <div className="mb-6 flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  {error}

                  <button onClick={() => setError('')} aria-label="Dismiss error">
                    <X size={17} />
                  </button>
                </div>
              )}

              {/* DASHBOARD STATISTICS */}

              <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Repositories Found"
                  value={formatNumber(repositories.length)}
                  subtitle="Repositories in your current collection"
                  icon={Code2}
                />

                <StatCard
                  title="Total Stars"
                  value={formatNumber(totalStars)}
                  subtitle="Across displayed repositories"
                  icon={Star}
                />

                <StatCard
                  title="Total Forks"
                  value={formatNumber(totalForks)}
                  subtitle="Community contributions"
                  icon={GitFork}
                />

                <StatCard
                  title="Open Issues"
                  value={formatNumber(totalIssues)}
                  subtitle="Across displayed repositories"
                  icon={CircleDot}
                />
              </section>

              {/* REPOSITORY ANALYTICS */}

              <section className="mb-8 rounded-2xl border border-white/10 bg-slate-900 p-5 sm:p-7">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">Repository Analytics</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Stars and forks across your displayed repositories
                    </p>
                  </div>

                  <div className="flex gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-indigo-500" />
                      Stars
                    </span>

                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-cyan-400" />
                      Forks
                    </span>
                  </div>
                </div>

                <div className="h-72 w-full">
                  {repositories.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#263247" vertical={false} />

                        <XAxis
                          dataKey="name"
                          stroke="#64748b"
                          tick={{ fill: '#94a3b8', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          stroke="#64748b"
                          tick={{ fill: '#94a3b8', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#111827',
                            border: '1px solid #334155',
                            borderRadius: '12px',
                            color: '#fff',
                          }}
                        />

                        <Bar dataKey="stars" fill="#818cf8" radius={[5, 5, 0, 0]} />
                        <Bar dataKey="forks" fill="#22d3ee" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <BarChart3 size={35} className="text-slate-600" />
                      <p className="mt-3 text-sm text-slate-400">
                        Search or analyze repositories to generate analytics.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* EXPLORE REPOSITORIES */}

              <section>
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Explore Repositories</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {repositories.length} repositories displayed
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setRepositories([])
                      setQuery('')
                      setError('')
                      setSelectedRepo(null)
                      setDirectRepoError('')
                    }}
                    className="flex items-center gap-2 text-xs text-slate-400 hover:text-white"
                  >
                    <RefreshCw size={14} />
                    Reset
                  </button>
                </div>

                {repositories.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
                    {repositories.map(repo => (
                      <RepositoryCard
                        key={repo.id}
                        repo={repo}
                        isBookmarked={isBookmarked(repo)}
                        onBookmark={toggleBookmark}
                        onSelect={loadRepositoryInsights}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/50 px-6 py-16 text-center">
                    <Search size={35} className="mx-auto text-indigo-400" />

                    <h3 className="mt-5 text-lg font-semibold">
                      Start exploring GitHub
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Search for repositories or paste a direct GitHub
                      repository URL into the Universal Repository Analyzer.
                    </p>
                  </div>
                )}
              </section>

              {/* REPOSITORY INSIGHTS */}

              {selectedRepo && (
                <section className="mt-10 rounded-2xl border border-indigo-400/20 bg-slate-900 p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[2px] text-indigo-400">
                        Repository intelligence
                      </p>

                      <h2 className="mt-2 text-2xl font-bold">
                        {selectedRepo.full_name}
                      </h2>

                      <p className="mt-2 text-sm text-slate-400">
                        {selectedRepo.description || 'No description available.'}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedRepo(null)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                      aria-label="Close repository details"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* REPOSITORY STATS */}

                  <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                      { label: 'Stars', value: formatNumber(selectedRepo.stargazers_count), icon: Star },
                      { label: 'Forks', value: formatNumber(selectedRepo.forks_count), icon: GitFork },
                      { label: 'Watchers', value: formatNumber(selectedRepo.watchers_count), icon: Users },
                      { label: 'Open Issues', value: formatNumber(selectedRepo.open_issues_count), icon: CircleDot },
                    ].map(stat => {
                      const Icon = stat.icon

                      return (
                        <div key={stat.label} className="rounded-xl bg-[#111c30] p-4">
                          <Icon size={17} className="text-indigo-400" />
                          <p className="mt-3 text-xl font-bold">{stat.value}</p>
                          <p className="mt-1 text-xs text-slate-500">{stat.label}</p>
                        </div>
                      )
                    })}
                  </div>

                  <HealthScore repo={selectedRepo} />
                  <RepositoryGrowthAnalysis repo={selectedRepo} />


                  <RepositoryRiskAnalysis
                    repo={selectedRepo}
                    commits={commits}
                    contributors={contributors}
                    loading={activityLoading}
                  />
                  {/* ISSUE & PULL REQUEST ANALYTICS */}

<div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">

  {/* ISSUE ANALYTICS */}

  <div className="rounded-2xl border border-white/5 bg-[#111c30] p-5 sm:p-6">

    <div className="mb-5 flex items-center justify-between">
      <div>
        <h3 className="flex items-center gap-2 font-semibold">
          <CircleDot size={18} className="text-indigo-400" />
          Issue Analytics
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Repository issue resolution statistics
        </p>
      </div>
    </div>

    {analyticsLoading ? (
      <div className="flex h-36 items-center justify-center">
        <Loader2 className="animate-spin text-indigo-400" />
      </div>
    ) : issueAnalytics ? (
      <>
        <div className="mb-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#080d1a] p-3">
            <p className="text-xl font-bold">
              {formatNumber(issueAnalytics.totalIssues)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Total</p>
          </div>

          <div className="rounded-xl bg-[#080d1a] p-3">
            <p className="text-xl font-bold text-amber-400">
              {formatNumber(issueAnalytics.openIssues)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Open</p>
          </div>

          <div className="rounded-xl bg-[#080d1a] p-3">
            <p className="text-xl font-bold text-emerald-400">
              {formatNumber(issueAnalytics.closedIssues)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Closed</p>
          </div>
        </div>

        <div className="mb-2 flex justify-between text-sm">
          <span className="text-slate-400">Issue resolution rate</span>
          <span className="font-semibold text-emerald-400">
            {issueAnalytics.closedPercentage.toFixed(1)}%
          </span>
        </div>

        <div className="flex h-3 overflow-hidden rounded-full bg-slate-700">
          <div
            className="bg-emerald-500 transition-all"
            style={{ width: `${issueAnalytics.closedPercentage}%` }}
          />
          <div
            className="bg-amber-500 transition-all"
            style={{ width: `${issueAnalytics.openPercentage}%` }}
          />
        </div>
      </>
    ) : (
      <p className="py-8 text-sm text-slate-500">
        Issue analytics are unavailable.
      </p>
    )}

  </div>

  {/* PULL REQUEST ANALYTICS */}

  <div className="rounded-2xl border border-white/5 bg-[#111c30] p-5 sm:p-6">

    <div className="mb-5">
      <h3 className="flex items-center gap-2 font-semibold">
        <GitPullRequest size={18} className="text-indigo-400" />
        Pull Request Analytics
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Pull request merging and resolution statistics
      </p>
    </div>

    {analyticsLoading ? (
      <div className="flex h-36 items-center justify-center">
        <Loader2 className="animate-spin text-indigo-400" />
      </div>
    ) : pullRequestAnalytics ? (
      <>
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#080d1a] p-3">
            <p className="text-xl font-bold">
              {formatNumber(pullRequestAnalytics.totalPullRequests)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Total PRs</p>
          </div>

          <div className="rounded-xl bg-[#080d1a] p-3">
            <p className="text-xl font-bold text-emerald-400">
              {formatNumber(pullRequestAnalytics.mergedPullRequests)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Merged PRs</p>
          </div>

          <div className="rounded-xl bg-[#080d1a] p-3">
            <p className="text-xl font-bold text-amber-400">
              {formatNumber(pullRequestAnalytics.openPullRequests)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Open PRs</p>
          </div>

          <div className="rounded-xl bg-[#080d1a] p-3">
            <p className="text-xl font-bold text-slate-300">
              {formatNumber(pullRequestAnalytics.closedPullRequests)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Closed PRs</p>
          </div>
        </div>

        <div className="mb-2 flex justify-between text-sm">
          <span className="text-slate-400">PR merge rate</span>
          <span className="font-semibold text-emerald-400">
            {pullRequestAnalytics.mergePercentage.toFixed(1)}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-slate-700">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{
              width: `${pullRequestAnalytics.mergePercentage}%`,
            }}
          />
        </div>
      </>
    ) : (
      <p className="py-8 text-sm text-slate-500">
        Pull request analytics are unavailable.
      </p>
    )}

  </div>

</div>

{analyticsError && (
  <p className="mt-3 text-xs text-amber-400">
    {analyticsError}
  </p>
)}

                  {/* LANGUAGE DISTRIBUTION */}

                  <div className="mt-8 rounded-2xl border border-white/5 bg-[#111c30] p-5 sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="flex items-center gap-2 font-semibold">
                          <Code2 size={18} className="text-indigo-400" />
                          Language Distribution
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Breakdown of languages used in this repository
                        </p>
                      </div>

                      {languageData.length > 0 && (
                        <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
                          {languageData.length} languages detected
                        </span>
                      )}
                    </div>

                    {languageLoading ? (
                      <div className="flex h-48 items-center justify-center gap-3 text-sm text-slate-400">
                        <Loader2 size={19} className="animate-spin text-indigo-400" />
                        Loading language statistics...
                      </div>
                    ) : languageError ? (
                      <p className="py-8 text-sm text-amber-400">{languageError}</p>
                    ) : languageData.length > 0 ? (
                      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                        <div className="h-64 min-w-0">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={languageData}
                                dataKey="bytes"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={62}
                                outerRadius={100}
                                paddingAngle={3}
                              >
                                {languageData.map((item, index) => (
                                  <Cell
                                    key={item.name}
                                    fill={LANGUAGE_COLORS[index % LANGUAGE_COLORS.length]}
                                  />
                                ))}
                              </Pie>

                              <Tooltip
                                formatter={value => `${formatNumber(Number(value))} bytes`}
                                contentStyle={{
                                  backgroundColor: '#111827',
                                  border: '1px solid #334155',
                                  borderRadius: '10px',
                                  color: '#fff',
                                }}
                              />

                              <Legend
                                wrapperStyle={{ color: '#cbd5e1', fontSize: '12px' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="space-y-4">
                          {languageData.map((item, index) => (
                            <div key={item.name}>
                              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                                <span className="flex items-center gap-2 font-medium">
                                  <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{
                                      backgroundColor: LANGUAGE_COLORS[index % LANGUAGE_COLORS.length],
                                    }}
                                  />
                                  {item.name}
                                </span>

                                <span className="text-slate-300">
                                  {item.percentage.toFixed(1)}%
                                </span>
                              </div>

                              <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${item.percentage}%`,
                                    backgroundColor: LANGUAGE_COLORS[index % LANGUAGE_COLORS.length],
                                  }}
                                />
                              </div>

                              <p className="mt-1 text-right text-[11px] text-slate-500">
                                {formatNumber(item.bytes)} bytes
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="py-8 text-center text-sm text-slate-500">
                        No language data available for this repository.
                      </p>
                    )}
                  </div>

                  {/* COMMITS AND CONTRIBUTORS */}

                  <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div>
                      <h3 className="mb-4 flex items-center gap-2 font-semibold">
                        <GitCommit size={18} className="text-indigo-400" />
                        Recent Commits
                      </h3>

                      {activityLoading ? (
                        <Loader2 className="animate-spin text-indigo-400" />
                      ) : commits.length > 0 ? (
                        <div className="space-y-3">
                          {commits.slice(0, 5).map(commit => (
                            <a
                              key={commit.sha}
                              href={commit.html_url}
                              target="_blank"
                              rel="noreferrer"
                              className="block rounded-xl bg-[#111c30] p-3 transition hover:bg-[#17243a]"
                            >
                              <p className="line-clamp-2 text-sm text-slate-200">
                                {commit.commit.message.split('\n')[0]}
                              </p>

                              <p className="mt-2 text-xs text-slate-500">
                                {commit.commit.author?.name || 'Unknown author'}
                                {' · '}
                                {formatDate(commit.commit.author?.date || '')}
                              </p>
                            </a>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">
                          No recent commits available.
                        </p>
                      )}
                    </div>

                    <div>
                      <h3 className="mb-4 flex items-center gap-2 font-semibold">
                        <Users size={18} className="text-indigo-400" />
                        Top Contributors
                      </h3>

                      {activityLoading ? (
                        <Loader2 className="animate-spin text-indigo-400" />
                      ) : contributors.length > 0 ? (
                        <div className="space-y-3">
                          {contributors.slice(0, 5).map(person => (
                            <a
                              key={person.login}
                              href={`https://github.com/${person.login}`}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between rounded-xl bg-[#111c30] p-3 transition hover:bg-[#17243a]"
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={person.avatar_url}
                                  alt={person.login}
                                  className="h-9 w-9 rounded-full"
                                />

                                <span className="text-sm font-medium">
                                  {person.login}
                                </span>
                              </div>

                              <span className="text-xs text-indigo-300">
                                {formatNumber(person.contributions)} commits
                              </span>
                            </a>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">
                          No contributor information available.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* WEEKLY ACTIVITY */}

                  <div className="mt-8">
                    <h3 className="mb-4 flex items-center gap-2 font-semibold">
                      <TrendingUp size={18} className="text-indigo-400" />
                      Weekly Commit Activity
                    </h3>

                    {activityLoading ? (
                      <Loader2 className="animate-spin text-indigo-400" />
                    ) : weeklyActivity.length > 0 ? (
                      <div className="h-56 rounded-xl bg-[#111c30] p-3">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={weeklyActivity}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#263247" vertical={false} />

                            <XAxis
                              dataKey="week"
                              tickFormatter={(value: number) =>
                                formatDate(new Date(value * 1000).toISOString())
                              }
                              stroke="#64748b"
                              tick={{ fill: '#94a3b8', fontSize: 10 }}
                            />

                            <YAxis
                              stroke="#64748b"
                              tick={{ fill: '#94a3b8', fontSize: 10 }}
                            />

                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#111827',
                                border: '1px solid #334155',
                                borderRadius: '10px',
                              }}
                            />

                            <Bar dataKey="total" fill="#818cf8" radius={[5, 5, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        Weekly activity data is not available yet.
                      </p>
                    )}

                    {activityError && (
                      <p className="mt-3 text-xs text-amber-400">
                        {activityError}
                      </p>
                    )}
                  </div>

                  {/* REPOSITORY INFORMATION */}

                  <div className="mt-6 flex flex-wrap gap-4 border-t border-white/10 pt-5 text-xs text-slate-400">
                    <span>
                      Primary language: {selectedRepo.language || 'Not specified'}
                    </span>

                    <span>Created: {formatDate(selectedRepo.created_at)}</span>
                    <span>Last updated: {formatDate(selectedRepo.updated_at)}</span>
                    <span>Size: {formatNumber(selectedRepo.size)} KB</span>
                  </div>

                  <a
                    href={selectedRepo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-500"
                  >
                    View on GitHub
                    <ExternalLink size={16} />
                  </a>
                </section>
              )}
            </>
          )}

          {/* BOOKMARKS PAGE */}

          {page === 'bookmarks' && (
            <section>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Your Collection</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {bookmarks.length} saved repositories
                  </p>
                </div>

                {bookmarks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setBookmarks([])
                      setBookmarkNotice({
                        kind: 'cleared',
                        message: 'All bookmarks removed',
                      })
                    }}
                    className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={15} />
                    Clear all
                  </button>
                )}
              </div>

              {bookmarks.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
                  {bookmarks.map(repo => (
                    <div key={repo.id} className="relative">
                      <RepositoryCard
                        repo={repo}
                        isBookmarked
                        onBookmark={toggleBookmark}
                        onSelect={loadRepositoryInsights}
                      />

                      <button
                        type="button"
                        onClick={() => toggleBookmark(repo)}
                        className="absolute bottom-5 right-5 rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                        aria-label={`Remove ${repo.full_name} from bookmarks`}
                        title="Remove from bookmarks"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/50 px-6 py-16 text-center">
                  <Bookmark size={35} className="mx-auto text-slate-600" />

                  <h3 className="mt-5 text-lg font-semibold">No bookmarks yet</h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Save interesting repositories from your dashboard.
                  </p>

                  <button
                    onClick={() => setPage('dashboard')}
                    className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500"
                  >
                    Explore repositories
                  </button>
                </div>
              )}
            </section>
          )}

          {/* COMPARE PAGE */}

          {page === 'compare' && (
            <section>
              <div className="mb-8 rounded-2xl border border-white/10 bg-slate-900 p-5 sm:p-8">
                <div className="mb-7">
                  <div className="mb-3 flex items-center gap-2 text-indigo-400">
                    <GitPullRequest size={20} />
                    <span className="text-xs font-semibold uppercase tracking-[2px]">
                      Comparative analysis
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold">Compare two repositories</h2>

                  <p className="mt-2 text-sm text-slate-400">
                    Analyze popularity, community engagement and project size.
                  </p>
                </div>

                <form onSubmit={compareRepositories}>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs text-slate-400">
                        First repository
                      </label>

                      <input
                        value={compareOne}
                        onChange={event => setCompareOne(event.target.value)}
                        placeholder="e.g. facebook/react"
                        className="w-full rounded-xl border border-white/10 bg-[#111c30] px-4 py-3 text-sm outline-none transition focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs text-slate-400">
                        Second repository
                      </label>

                      <input
                        value={compareTwo}
                        onChange={event => setCompareTwo(event.target.value)}
                        placeholder="e.g. vuejs/core"
                        className="w-full rounded-xl border border-white/10 bg-[#111c30] px-4 py-3 text-sm outline-none transition focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Enter owner/repository or a complete GitHub repository URL.
                  </p>

                  <button
                    type="submit"
                    disabled={compareLoading}
                    className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {compareLoading
                      ? <Loader2 size={17} className="animate-spin" />
                      : <BarChart3 size={17} />}

                    {compareLoading ? 'Analyzing...' : 'Compare repositories'}
                  </button>
                </form>

                {compareError && (
                  <p className="mt-4 text-sm text-red-400">{compareError}</p>
                )}
              </div>

              {/* COMPARISON RESULTS */}

              {comparison && comparison.length === 2 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {comparison.map(repo => (
                      <div key={repo.id} className="rounded-2xl border border-white/10 bg-slate-900 p-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={repo.owner.avatar_url}
                            alt={repo.owner.login}
                            className="h-12 w-12 rounded-xl"
                          />

                          <div className="min-w-0">
                            <h3 className="truncate text-lg font-bold">{repo.name}</h3>
                            <p className="truncate text-xs text-slate-500">{repo.full_name}</p>
                          </div>
                        </div>

                        <p className="mt-4 min-h-[45px] text-sm text-slate-400">
                          {repo.description || 'No description available.'}
                        </p>

                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300"
                        >
                          View repository
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    ))}
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                    <div className="border-b border-white/10 p-5">
                      <h3 className="font-semibold">Performance comparison</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Live repository statistics from GitHub
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[500px] text-left text-sm">
                        <thead className="bg-[#111c30] text-xs text-slate-400">
                          <tr>
                            <th className="px-5 py-4">Metric</th>
                            <th className="px-5 py-4">{comparison[0].name}</th>
                            <th className="px-5 py-4">{comparison[1].name}</th>
                            <th className="px-5 py-4">Leading</th>
                          </tr>
                        </thead>

                        <tbody>
                          {[
                            {
                              name: 'Stars',
                              a: comparison[0].stargazers_count,
                              b: comparison[1].stargazers_count,
                              higher: true,
                            },
                            {
                              name: 'Forks',
                              a: comparison[0].forks_count,
                              b: comparison[1].forks_count,
                              higher: true,
                            },
                            {
                              name: 'Watchers',
                              a: comparison[0].watchers_count,
                              b: comparison[1].watchers_count,
                              higher: true,
                            },
                            {
                              name: 'Open Issues',
                              a: comparison[0].open_issues_count,
                              b: comparison[1].open_issues_count,
                              higher: false,
                            },
                            {
                              name: 'Repository Size',
                              a: comparison[0].size,
                              b: comparison[1].size,
                              higher: true,
                            },
                          ].map(metric => {
                            const firstWins = metric.higher
                              ? metric.a > metric.b
                              : metric.a < metric.b

                            const secondWins = metric.higher
                              ? metric.b > metric.a
                              : metric.b < metric.a

                            const leader = firstWins
                              ? comparison[0].name
                              : secondWins
                                ? comparison[1].name
                                : 'Tie'

                            return (
                              <tr key={metric.name} className="border-t border-white/5">
                                <td className="px-5 py-4 text-slate-400">
                                  {metric.name}
                                </td>

                                <td className="px-5 py-4 font-medium">
                                  {formatNumber(metric.a)}
                                </td>

                                <td className="px-5 py-4 font-medium">
                                  {formatNumber(metric.b)}
                                </td>

                                <td className="px-5 py-4">
                                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                                    {leader !== 'Tie' && <Check size={13} />}
                                    {leader}
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {!comparison && (
                <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/50 px-6 py-14 text-center">
                  <BarChart3 size={35} className="mx-auto text-slate-600" />

                  <h3 className="mt-5 text-lg font-semibold">Ready to compare?</h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Enter two GitHub repositories above to generate a comparative analysis.
                  </p>
                </div>
              )}
            </section>
          )}

          {/* FOOTER */}

          <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-600">
            <p>GitSight · GitHub Repository Intelligence Platform</p>

            <p className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Powered by GitHub REST API
            </p>
          </footer>
        </main>
      </div>

      {bookmarkNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white shadow-2xl shadow-black/40"
        >
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
              bookmarkNotice.kind === 'added'
                ? 'bg-indigo-500/15 text-indigo-300'
                : 'bg-red-500/10 text-red-300'
            }`}
          >
            {bookmarkNotice.kind === 'added' ? (
              <Bookmark size={16} fill="currentColor" />
            ) : (
              <Trash2 size={16} />
            )}
          </span>
          <span>{bookmarkNotice.message}</span>
        </div>
      )}
    </div>
  )
}