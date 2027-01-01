import { useEffect, useState } from 'react'
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { TrendingUp, RefreshCw, Loader2, AlertCircle } from 'lucide-react'

interface Repository {
  full_name: string
}

interface Snapshot {
  id: number
  stars: number
  forks: number
  contributors: number
  openIssues: number
  capturedAt: string
}

interface GrowthData {
  repository: string
  totalSnapshots: number
  message?: string
  snapshots: Snapshot[]
  growth: {
    stars: number
    forks: number
    contributors: number
    openIssues: number
  } | null
}

export default function RepositoryGrowthAnalysis({
  repo,
}: {
  repo: Repository
}) {
  const [data, setData] = useState<GrowthData | null>(null)
  const [loading, setLoading] = useState(true)
  const [capturing, setCapturing] = useState(false)
  const [error, setError] = useState('')

  const [owner, name] = repo.full_name.split('/')

  async function loadGrowth() {
    try {
      setError('')

      const response = await fetch(
        `http://localhost:5000/api/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/growth`,
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to load growth data')
      }

      setData(result.data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setLoading(true)
    loadGrowth()
    // Reload when the selected repository changes.
  }, [repo.full_name])

  async function captureSnapshot() {
    try {
      setCapturing(true)
      setError('')

      const response = await fetch(
        `http://localhost:5000/api/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/snapshot`,
        {
          method: 'POST',
        },
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Snapshot capture failed')
      }

      await loadGrowth()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Snapshot capture failed',
      )
    } finally {
      setCapturing(false)
    }
  }

  const growthCards = [
    {
      label: 'Star Growth',
      value: data?.growth?.stars ?? 0,
    },
    {
      label: 'Fork Growth',
      value: data?.growth?.forks ?? 0,
    },
    {
      label: 'Contributor Growth',
      value: data?.growth?.contributors ?? 0,
    },
  ]

  const chartData =
    data?.snapshots.map((snapshot) => ({
      date: new Date(snapshot.capturedAt).toLocaleDateString(),
      stars: snapshot.stars,
      forks: snapshot.forks,
      contributors: snapshot.contributors,
    })) ?? []

  return (
    <section className="mt-8 rounded-2xl border border-white/5 bg-[#111c30] p-5 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <TrendingUp className="text-emerald-400" size={20} />
            Repository Growth Analysis
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Historical repository performance and growth tracking
          </p>
        </div>

        <button
          onClick={captureSnapshot}
          disabled={capturing || loading}
          className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {capturing ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <RefreshCw size={16} />
          )}
          {capturing ? 'Capturing...' : 'Capture Snapshot'}
        </button>
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="animate-spin text-emerald-400" size={28} />
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {growthCards.map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-white/5 bg-[#17243a] p-4"
              >
                <p className="text-sm text-slate-400">{card.label}</p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {card.value > 0 ? '+' : ''}
                  {card.value.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Since first recorded snapshot
                </p>
              </div>
            ))}
          </div>

          {chartData.length >= 2 ? (
            <div className="rounded-xl border border-white/5 bg-[#17243a] p-4">
              <h3 className="mb-4 font-semibold text-white">
                Star Growth Over Time
              </h3>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="starGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111c30',
                        border: '1px solid #334155',
                        borderRadius: '10px',
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="stars"
                      stroke="#34d399"
                      fill="url(#starGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-600 p-8 text-center">
              <TrendingUp className="mx-auto mb-3 text-emerald-400" size={28} />
              <h3 className="font-semibold text-white">
                {chartData.length === 0
                  ? 'No Growth Data Yet'
                  : 'Growth Tracking Started'}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {chartData.length === 0
                  ? 'Capture your first repository snapshot to start tracking historical growth.'
                  : 'Capture another snapshot later to compare repository growth over time.'}
              </p>
            </div>
          )}

          <div className="mt-6">
            <h3 className="mb-3 font-semibold text-white">
              Snapshot History
            </h3>

            {data?.snapshots.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 text-slate-400">
                    <tr>
                      <th className="py-3 pr-4">Captured At</th>
                      <th className="py-3 pr-4">Stars</th>
                      <th className="py-3 pr-4">Forks</th>
                      <th className="py-3 pr-4">Contributors</th>
                      <th className="py-3">Open Issues</th>
                    </tr>
                  </thead>

                  <tbody>
                    {[...data.snapshots].reverse().map((snapshot) => (
                      <tr
                        key={snapshot.id}
                        className="border-b border-white/5 text-slate-300"
                      >
                        <td className="py-3 pr-4">
                          {new Date(snapshot.capturedAt).toLocaleString()}
                        </td>
                        <td className="py-3 pr-4">
                          {snapshot.stars.toLocaleString()}
                        </td>
                        <td className="py-3 pr-4">
                          {snapshot.forks.toLocaleString()}
                        </td>
                        <td className="py-3 pr-4">
                          {snapshot.contributors.toLocaleString()}
                        </td>
                        <td className="py-3">
                          {snapshot.openIssues.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No snapshots have been recorded yet.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  )
}