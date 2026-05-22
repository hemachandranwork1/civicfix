import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, ExternalLink } from 'lucide-react'
import StatusBadge from '../components/StatusBadge.jsx'
import ShimmerLoader from '../components/ShimmerLoader.jsx'
import api from '../api/client.js'

const CATEGORIES = ['All', 'Pothole', 'Garbage', 'Streetlight', 'Water Leak', 'Other']
const STATUSES = ['All', 'Reported', 'Under Review', 'In Progress', 'Resolved', 'Rejected']

export default function Issues() {
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/admin/issues').then(r => { setIssues(r.data); setLoading(false) })
  }, [])

  const filtered = issues.filter(i => {
    const matchSearch = i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.reporter_name?.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'All' || i.category === category
    const matchStatus = status === 'All' || i.status === status
    return matchSearch && matchCat && matchStatus
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-white">Issues</h1>
        <p className="text-civic-muted text-sm mt-1">{filtered.length} of {issues.length} issues</p>
      </div>

      <div className="glass rounded-2xl p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-civic-muted" />
          <input
            placeholder="Search issues..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-civic-muted focus:outline-none focus:border-[#00D4FF]/50"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${category === c ? 'bg-[#00D4FF]/10 text-[#00D4FF] border border-[#00D4FF]/30' : 'text-civic-muted hover:text-white border border-white/5 hover:border-white/10'
                }`}>{c}</button>
          ))}
        </div>
        <select
          value={status} onChange={e => setStatus(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
        >
          {STATUSES.map(s => <option key={s} value={s} className="bg-civic-800">{s}</option>)}
        </select>
      </div>

      {loading ? <ShimmerLoader rows={6} /> : (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                {['Issue', 'Category', 'Reporter', 'Status', 'Votes', 'Date', 'Action'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-civic-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(issue => (
                <tr key={issue.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {issue.image_url && (
                        <img src={issue.image_url} alt="" className="w-9 h-9 rounded-lg object-cover" />
                      )}
                      <span className="text-sm text-white font-medium line-clamp-1">{issue.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-civic-muted">{issue.category}</td>
                  <td className="px-4 py-3 text-sm text-civic-muted">{issue.reporter_name}</td>
                  <td className="px-4 py-3"><StatusBadge status={issue.status} /></td>
                  <td className="px-4 py-3 text-sm text-civic-muted">{issue.vote_count}</td>
                  <td className="px-4 py-3 text-sm text-civic-muted">
                    {new Date(issue.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => navigate(`/issues/${issue.id}`)}
                      className="p-1.5 rounded-lg hover:bg-white/5 text-civic-muted hover:text-[#00D4FF] transition-all">
                      <ExternalLink size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-12 text-civic-muted text-sm">No issues found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
