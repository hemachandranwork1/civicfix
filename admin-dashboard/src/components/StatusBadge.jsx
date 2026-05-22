const config = {
  Reported: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
  'Under Review': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  'In Progress': { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
  Resolved: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20' },
  Rejected: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' }
}

export default function StatusBadge({ status }) {
  const c = config[status] || config.Reported
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${c.bg} ${c.text} ${c.border}`}>
      {status}
    </span>
  )
}
