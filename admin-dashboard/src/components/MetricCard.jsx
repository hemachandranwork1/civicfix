export default function MetricCard({ label, value, icon: Icon, color = '#00D4FF', delta }) {
  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-civic-muted text-sm">{label}</span>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <Icon size={18} style={{ color }} />
        </div>
      </div>
      <div>
        <p className="text-3xl font-semibold text-white">{value}</p>
        {delta && <p className="text-xs text-civic-muted mt-1">{delta}</p>}
      </div>
    </div>
  )
}
