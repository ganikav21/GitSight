import { useEffect, useState, type FormEvent } from 'react'
import {
  Activity, ArrowUpRight, BarChart3, Bookmark, Check, Code2, GitCommit,
  GitFork, GitPullRequest, LayoutDashboard, Loader2, Search, Star, Trash2,
  Users, X, ExternalLink, TrendingUp, CircleDot, RefreshCw,
} from 'lucide-react'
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

type Page = 'dashboard' | 'bookmarks' | 'compare'

const API = 'https://api.github.com'

const LANGUAGE_COLORS = [
  '#818cf8',
  '#22d3ee',
  '#34d399',
  '#fbbf24',
  '#f472b6',
  '#a78bfa',
  '#fb923c',
  '#60a5fa',
  '#f87171',
  '#a3e635',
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

const getErrorMessage = (error: unknown): string =>
  error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'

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
      throw new Error('Repository not found.')
    }

    throw new Error(`GitHub API error: ${response.status}`)
  }

  return response.json() as Promise<T>
}

interface StatCardProps {
  title: string
  value: string
  subtitle: string
  icon: typeof Star
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: StatCardProps) {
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
            <h3 className="truncate font-semibold text-white">
              {repo.name}
            </h3>

            <p className="truncate text-xs text-slate-500">
              {repo.owner.login}
            </p>
          </div>
        </div>

        <button
          onClick={() => onBookmark(repo)}
          aria-label="Toggle bookmark"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-indigo-400"
        >
          <Bookmark
            size={18}
            fill={isBookmarked ? 'currentColor' : 'none'}
            className={isBookmarked ? 'text-indigo-400' : ''}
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

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [query, setQuery] = useState('')
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [bookmarks, setBookmarks] = useState<Repository[]>(() => {
    try {
      const saved = localStorage.getItem('gitsight-bookmarks')

      return saved
        ? (JSON.parse(saved) as Repository[])
        : []
    } catch {
      return []
    }
  })

  const [selectedRepo, setSelectedRepo] =
    useState<Repository | null>(null)

  const [commits, setCommits] = useState<Commit[]>([])
  const [contributors, setContributors] = useState<Contributor[]>([])
  const [weeklyActivity, setWeeklyActivity] =
    useState<WeeklyActivity[]>([])

  const [activityLoading, setActivityLoading] = useState(false)
  const [activityError, setActivityError] = useState('')

  const [languages, setLanguages] =
    useState<Record<string, number>>({})

  const [languageLoading, setLanguageLoading] = useState(false)
  const [languageError, setLanguageError] = useState('')

  const [compareOne, setCompareOne] = useState('')
  const [compareTwo, setCompareTwo] = useState('')

  const [comparison, setComparison] =
    useState<Repository[] | null>(null)

  const [compareLoading, setCompareLoading] = useState(false)
  const [compareError, setCompareError] = useState('')

  useEffect(() => {
    localStorage.setItem(
      'gitsight-bookmarks',
      JSON.stringify(bookmarks),
    )
  }, [bookmarks])

  const toggleBookmark = (repo: Repository) => {
    setBookmarks(previous =>
      previous.some(item => item.id === repo.id)
        ? previous.filter(item => item.id !== repo.id)
        : [...previous, repo],
    )
  }

  const isBookmarked = (repo: Repository) =>
    bookmarks.some(item => item.id === repo.id)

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
      const data = await fetchGitHub<GitHubSearchResponse>(
        `${API}/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=12`,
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

  const loadRepositoryInsights = async (repo: Repository) => {
    setSelectedRepo(repo)

    setActivityLoading(true)
    setActivityError('')

    setLanguageLoading(true)
    setLanguageError('')

    setCommits([])
    setContributors([])
    setWeeklyActivity([])
    setLanguages({})

    fetchGitHub<Record<string, number>>(
      `${API}/repos/${repo.full_name}/languages`,
    )
      .then(setLanguages)
      .catch(err => setLanguageError(getErrorMessage(err)))
      .finally(() => setLanguageLoading(false))

    try {
      const [
        commitData,
        contributorData,
        activityData,
      ] = await Promise.all([
        fetchGitHub<Commit[]>(
          `${API}/repos/${repo.full_name}/commits?per_page=8`,
        ),

        fetchGitHub<Contributor[]>(
          `${API}/repos/${repo.full_name}/contributors?per_page=5`,
        ),

        fetchGitHub<WeeklyActivity[]>(
          `${API}/repos/${repo.full_name}/stats/commit_activity`,
        ),
      ])

      setCommits(commitData)
      setContributors(contributorData)

      setWeeklyActivity(
        activityData.slice(-12).map(item => ({
          week: item.week,
          total: item.total,
        })),
      )
    } catch (err) {
      setActivityError(getErrorMessage(err))
    } finally {
      setActivityLoading(false)
    }
  }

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
      value.trim().replace(/^\/|\/$/g, '')

    try {
      const [first, second] = await Promise.all([
        fetchGitHub<Repository>(
          `${API}/repos/${normalize(compareOne)}`,
        ),

        fetchGitHub<Repository>(
          `${API}/repos/${normalize(compareTwo)}`,
        ),
      ])

      setComparison([first, second])
    } catch (err) {
      setCompareError(
        `${getErrorMessage(err)} Use the format owner/repository.`,
      )
    } finally {
      setCompareLoading(false)
    }
  }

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
    name:
      repo.name.length > 13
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
    {
      id: 'dashboard' as Page,
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'bookmarks' as Page,
      label: 'Bookmarks',
      icon: Bookmark,
    },
    {
      id: 'compare' as Page,
      label: 'Compare',
      icon: GitPullRequest,
    },
  ]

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
              <h1 className="text-xl font-bold tracking-tight">
                GitSight
              </h1>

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

                    {item.id === 'bookmarks' &&
                      bookmarks.length > 0 && (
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
              <span className="text-sm font-semibold">
                GitSight Insights
              </span>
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

          {/* SEARCH */}

          {page === 'dashboard' && (
            <form
              onSubmit={searchRepositories}
              className="mb-8 flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900 p-3 sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-3 px-3">
                <Search
                  size={20}
                  className="shrink-0 text-slate-500"
                />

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
                {loading ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Search size={17} />
                )}

                {loading ? 'Searching...' : 'Search'}
              </button>
            </form>
          )}

          {/* ERROR MESSAGE */}

          {error && page === 'dashboard' && (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              {error}

              <button
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* DASHBOARD */}

          {page === 'dashboard' && (
            <>
              {/* STATISTICS */}

              <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Repositories Found"
                  value={formatNumber(repositories.length)}
                  subtitle="Matching your search"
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
                    <h2 className="text-lg font-semibold">
                      Repository Analytics
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Stars and forks across your search results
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
                      <BarChart
                        data={chartData}
                        margin={{
                          top: 10,
                          right: 10,
                          left: -15,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#263247"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="name"
                          stroke="#64748b"
                          tick={{
                            fill: '#94a3b8',
                            fontSize: 11,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          stroke="#64748b"
                          tick={{
                            fill: '#94a3b8',
                            fontSize: 11,
                          }}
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

                        <Bar
                          dataKey="stars"
                          fill="#818cf8"
                          radius={[5, 5, 0, 0]}
                        />

                        <Bar
                          dataKey="forks"
                          fill="#22d3ee"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <BarChart3
                        size={35}
                        className="text-slate-600"
                      />

                      <p className="mt-3 text-sm text-slate-400">
                        Search repositories to generate analytics.
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* EXPLORE REPOSITORIES */}

              <section>
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Explore Repositories
                    </h2>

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
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10">
                      <Search
                        size={25}
                        className="text-indigo-400"
                      />
                    </div>

                    <h3 className="mt-5 text-lg font-semibold">
                      Start exploring GitHub
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Search for any technology, programming language or
                      project to discover repositories and analyze their
                      performance.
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
                        {selectedRepo.description ||
                          'No description available.'}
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
                      {
                        label: 'Stars',
                        value: formatNumber(
                          selectedRepo.stargazers_count,
                        ),
                        icon: Star,
                      },
                      {
                        label: 'Forks',
                        value: formatNumber(
                          selectedRepo.forks_count,
                        ),
                        icon: GitFork,
                      },
                      {
                        label: 'Watchers',
                        value: formatNumber(
                          selectedRepo.watchers_count,
                        ),
                        icon: Users,
                      },
                      {
                        label: 'Open Issues',
                        value: formatNumber(
                          selectedRepo.open_issues_count,
                        ),
                        icon: CircleDot,
                      },
                    ].map(stat => {
                      const Icon = stat.icon

                      return (
                        <div
                          key={stat.label}
                          className="rounded-xl bg-[#111c30] p-4"
                        >
                          <Icon
                            size={17}
                            className="text-indigo-400"
                          />

                          <p className="mt-3 text-xl font-bold">
                            {stat.value}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {stat.label}
                          </p>
                        </div>
                      )
                    })}
                  </div>

                  {/* LANGUAGE DISTRIBUTION */}

                  <div className="mt-8 rounded-2xl border border-white/5 bg-[#111c30] p-5 sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="flex items-center gap-2 font-semibold">
                          <Code2
                            size={18}
                            className="text-indigo-400"
                          />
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
                        <Loader2
                          size={19}
                          className="animate-spin text-indigo-400"
                        />
                        Loading language statistics...
                      </div>
                    ) : languageError ? (
                      <p className="py-8 text-sm text-amber-400">
                        {languageError}
                      </p>
                    ) : languageData.length > 0 ? (
                      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                        <div className="h-64 min-w-0">
                          <ResponsiveContainer
                            width="100%"
                            height="100%"
                          >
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
                                    fill={
                                      LANGUAGE_COLORS[
                                        index % LANGUAGE_COLORS.length
                                      ]
                                    }
                                  />
                                ))}
                              </Pie>

                              <Tooltip
                                formatter={value =>
                                  `${formatNumber(Number(value))} bytes`
                                }
                                contentStyle={{
                                  backgroundColor: '#111827',
                                  border: '1px solid #334155',
                                  borderRadius: '10px',
                                  color: '#fff',
                                }}
                              />

                              <Legend
                                wrapperStyle={{
                                  color: '#cbd5e1',
                                  fontSize: '12px',
                                }}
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
                                      backgroundColor:
                                        LANGUAGE_COLORS[
                                          index % LANGUAGE_COLORS.length
                                        ],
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
                                    backgroundColor:
                                      LANGUAGE_COLORS[
                                        index % LANGUAGE_COLORS.length
                                      ],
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
                        <GitCommit
                          size={18}
                          className="text-indigo-400"
                        />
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
                                {commit.commit.author?.name ||
                                  'Unknown author'}
                                {' · '}
                                {formatDate(
                                  commit.commit.author?.date || '',
                                )}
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
                        <Users
                          size={18}
                          className="text-indigo-400"
                        />
                        Top Contributors
                      </h3>

                      {activityLoading ? (
                        <Loader2 className="animate-spin text-indigo-400" />
                      ) : contributors.length > 0 ? (
                        <div className="space-y-3">
                          {contributors.map(person => (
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
                      <TrendingUp
                        size={18}
                        className="text-indigo-400"
                      />
                      Weekly Commit Activity
                    </h3>

                    {activityLoading ? (
                      <Loader2 className="animate-spin text-indigo-400" />
                    ) : weeklyActivity.length > 0 ? (
                      <div className="h-56 rounded-xl bg-[#111c30] p-3">
                        <ResponsiveContainer
                          width="100%"
                          height="100%"
                        >
                          <BarChart data={weeklyActivity}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#263247"
                              vertical={false}
                            />

                            <XAxis
                              dataKey="week"
                              tickFormatter={(value: number) =>
                                formatDate(
                                  new Date(value * 1000).toISOString(),
                                )
                              }
                              stroke="#64748b"
                              tick={{
                                fill: '#94a3b8',
                                fontSize: 10,
                              }}
                            />

                            <YAxis
                              stroke="#64748b"
                              tick={{
                                fill: '#94a3b8',
                                fontSize: 10,
                              }}
                            />

                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#111827',
                                border: '1px solid #334155',
                                borderRadius: '10px',
                              }}
                            />

                            <Bar
                              dataKey="total"
                              fill="#818cf8"
                              radius={[5, 5, 0, 0]}
                            />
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
                      Primary language:{' '}
                      {selectedRepo.language || 'Not specified'}
                    </span>

                    <span>
                      Created: {formatDate(selectedRepo.created_at)}
                    </span>

                    <span>
                      Last updated: {formatDate(selectedRepo.updated_at)}
                    </span>

                    <span>
                      Size: {formatNumber(selectedRepo.size)} KB
                    </span>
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
                  <h2 className="text-xl font-semibold">
                    Your Collection
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {bookmarks.length} saved repositories
                  </p>
                </div>

                {bookmarks.length > 0 && (
                  <button
                    onClick={() => setBookmarks([])}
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
                        onClick={() => toggleBookmark(repo)}
                        className="absolute bottom-5 right-5 rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                        aria-label="Remove bookmark"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/50 px-6 py-16 text-center">
                  <Bookmark
                    size={35}
                    className="mx-auto text-slate-600"
                  />

                  <h3 className="mt-5 text-lg font-semibold">
                    No bookmarks yet
                  </h3>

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

                  <h2 className="text-2xl font-bold">
                    Compare two repositories
                  </h2>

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
                        onChange={event =>
                          setCompareOne(event.target.value)
                        }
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
                        onChange={event =>
                          setCompareTwo(event.target.value)
                        }
                        placeholder="e.g. vuejs/core"
                        className="w-full rounded-xl border border-white/10 bg-[#111c30] px-4 py-3 text-sm outline-none transition focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Enter repository names using owner/repository format.
                  </p>

                  <button
                    type="submit"
                    disabled={compareLoading}
                    className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {compareLoading ? (
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <BarChart3 size={17} />
                    )}

                    {compareLoading
                      ? 'Analyzing...'
                      : 'Compare repositories'}
                  </button>
                </form>

                {compareError && (
                  <p className="mt-4 text-sm text-red-400">
                    {compareError}
                  </p>
                )}
              </div>

              {/* COMPARISON RESULTS */}

              {comparison && comparison.length === 2 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {comparison.map(repo => (
                      <div
                        key={repo.id}
                        className="rounded-2xl border border-white/10 bg-slate-900 p-6"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={repo.owner.avatar_url}
                            alt={repo.owner.login}
                            className="h-12 w-12 rounded-xl"
                          />

                          <div className="min-w-0">
                            <h3 className="truncate text-lg font-bold">
                              {repo.name}
                            </h3>

                            <p className="truncate text-xs text-slate-500">
                              {repo.full_name}
                            </p>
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

                  {/* COMPARISON TABLE */}

                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                    <div className="border-b border-white/10 p-5">
                      <h3 className="font-semibold">
                        Performance comparison
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Live repository statistics from GitHub
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[500px] text-left text-sm">
                        <thead className="bg-[#111c30] text-xs text-slate-400">
                          <tr>
                            <th className="px-5 py-4">Metric</th>
                            <th className="px-5 py-4">
                              {comparison[0].name}
                            </th>
                            <th className="px-5 py-4">
                              {comparison[1].name}
                            </th>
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
                              <tr
                                key={metric.name}
                                className="border-t border-white/5"
                              >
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
                                    {leader !== 'Tie' && (
                                      <Check size={13} />
                                    )}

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
                  <BarChart3
                    size={35}
                    className="mx-auto text-slate-600"
                  />

                  <h3 className="mt-5 text-lg font-semibold">
                    Ready to compare?
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Enter two GitHub repositories above to generate a
                    comparative analysis.
                  </p>
                </div>
              )}
            </section>
          )}

          {/* FOOTER */}

          <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-600">
            <p>
              GitSight · GitHub Repository Intelligence Platform
            </p>

            <p className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Powered by GitHub REST API
            </p>
          </footer>
        </main>
      </div>
    </div>
  )
}
