import { useEffect, useState } from 'react'
import { FileText, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import MetricCard from '../components/MetricCard.jsx'
import { BarChartCard, PieChartCard } from '../components/IssueChart.jsx'
import ShimmerLoader from '../components/ShimmerLoader.jsx'
import api from '../api/client.js'

export default function Dashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/admin/analytics').then(r => setData(r.data)).catch(console.error)
  }, [])

  if (!data) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="shimmer h-28 rounded-2xl" />)}
      </div>
      <ShimmerLoader rows={3} />
    </div>
  )

  const rate = data.total ? Math.round((data.resolved / data.total) * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <p className="text-civic-muted text-sm mt-1">Overview of civic issues</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Issues" value={data.total} icon={FileText} color="#00D4FF" />
        <MetricCard label="Resolved" value={data.resolved} icon={CheckCircle} color="#00FF88" />
        <MetricCard label="Pending" value={data.total - data.resolved} icon={Clock} color="#FFB347" />
        <MetricCard label="Resolution Rate" value={`${rate}%`} icon={TrendingUp} color="#A855F7" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BarChartCard data={data.recent} title="Issues last 14 days" />
        <PieChartCard data={data.byCategory} title="Issues by category" />
      </div>

      <div className="glass rounded-2xl p-5">
        <p className="text-sm font-medium text-white mb-4">Status breakdown</p>
        <div className="space-y-3">
          {data.byStatus.map(s => {
            const pct = data.total ? Math.round((s.count / data.total) * 100) : 0
            const colors = { Reported: '#00D4FF', 'Under Review': '#FFB347', 'In Progress': '#A855F7', Resolved: '#00FF88', Rejected: '#FF6B6B' }
            return (
              <div key={s.status}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-civic-muted">{s.status}</span>
                  <span className="text-white">{s.count}</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: colors[s.status] || '#00D4FF' }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
