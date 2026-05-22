import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, User, Calendar, ThumbsUp } from 'lucide-react'
import { toast } from 'sonner'
import StatusBadge from '../components/StatusBadge.jsx'
import api from '../api/client.js'

const STATUSES = ['Reported', 'Under Review', 'In Progress', 'Resolved', 'Rejected']
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']

export default function IssueDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [issue, setIssue] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [form, setForm] = useState({ status: '', priority: '', note: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get(`/issues/${id}`).then(r => {
      setIssue(r.data)
      setForm({ status: r.data.status, priority: r.data.priority, note: '' })
    })
    api.get(`/issues/${id}/timeline`).then(r => setTimeline(r.data))
  }, [id])

  const save = async () => {
    setSaving(true)
    try {
      await api.put(`/admin/issues/${id}/status`, form)
      toast.success('Issue updated')
      navigate('/issues')
    } catch { toast.error('Failed to update') }
    finally { setSaving(false) }
  }

  if (!issue) return <div className="shimmer h-96 rounded-2xl" />

  const timelineColors = {
    Reported: '#00D4FF', 'Under Review': '#FFB347',
    'In Progress': '#A855F7', Resolved: '#00FF88', Rejected: '#FF6B6B'
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <button onClick={() => navigate('/issues')}
        className="flex items-center gap-2 text-civic-muted hover:text-white text-sm transition-colors">
        <ArrowLeft size={16} /> Back to issues
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          {issue.image_url && (
            <div className="glass rounded-2xl overflow-hidden">
              <img src={issue.image_url} alt="Issue" className="w-full h-56 object-cover" />
            </div>
          )}

          <div className="glass rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">{issue.title}</h2>
              <StatusBadge status={issue.status} />
            </div>
            <p className="text-civic-muted text-sm leading-relaxed">{issue.description}</p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                { icon: User, label: issue.reporter_name },
                { icon: Calendar, label: new Date(issue.created_at).toLocaleDateString() },
                { icon: ThumbsUp, label: `${issue.vote_count} votes` },
                { icon: MapPin, label: issue.address || `${issue.latitude?.toFixed(4)}, ${issue.longitude?.toFixed(4)}` }
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-sm text-civic-muted">
                  <Icon size={14} className="text-[#00D4FF]" />
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {issue.comments?.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <p className="text-sm font-medium text-white mb-3">Comments</p>
              <div className="space-y-3">
                {issue.comments.map(c => (
                  <div key={c.id} className="flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-[#00D4FF]/10 flex items-center justify-center text-xs text-[#00D4FF] shrink-0">
                      {c.author_name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs text-civic-muted mb-0.5">{c.author_name}</p>
                      <p className="text-sm text-white">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="glass rounded-2xl p-5 space-y-4">
            <p className="text-sm font-medium text-white">Update Issue</p>
            <div>
              <label className="text-xs text-civic-muted block mb-1.5">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#00D4FF]/50">
                {STATUSES.map(s => <option key={s} value={s} className="bg-civic-800">{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-civic-muted block mb-1.5">Priority</label>
              <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#00D4FF]/50">
                {PRIORITIES.map(p => <option key={p} value={p} className="bg-civic-800">{p}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-civic-muted block mb-1.5">Note (optional)</label>
              <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                rows={3} placeholder="Add a note..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-civic-muted focus:outline-none focus:border-[#00D4FF]/50 resize-none" />
            </div>
            <button onClick={save} disabled={saving}
              className="w-full py-2.5 rounded-xl text-sm font-medium text-civic-900 bg-gradient-to-r from-[#00D4FF] to-[#00FF88] hover:opacity-90 active:scale-95 transition-all disabled:opacity-50">
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>

          {timeline.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <p className="text-sm font-medium text-white mb-4">Timeline</p>
              <div className="relative pl-5">
                <div className="absolute left-1.5 top-0 bottom-0 w-px bg-white/10" />
                {timeline.map((t, i) => (
                  <div key={t.id} className="relative mb-4 last:mb-0">
                    <div className="absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border-2 border-civic-900"
                      style={{ background: timelineColors[t.new_status] || '#00D4FF' }} />
                    <p className="text-xs font-medium text-white">{t.new_status}</p>
                    <p className="text-xs text-civic-muted">{t.changed_by_name} · {new Date(t.created_at).toLocaleDateString()}</p>
                    {t.note && <p className="text-xs text-civic-muted mt-0.5 italic">{t.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
