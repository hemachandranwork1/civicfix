import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'

const COLORS = ['#00D4FF', '#00FF88', '#FF6B6B', '#FFB347', '#A855F7']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(15,32,64,0.95)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 8, padding: '8px 12px'
    }}>
      <p style={{ color: '#8892A4', fontSize: 12, margin: 0 }}>{label}</p>
      <p style={{ color: '#fff', fontWeight: 500, margin: 0 }}>{payload[0].value}</p>
    </div>
  )
}

export function BarChartCard({ data, title }) {
  return (
    <div style={{
      background: 'rgba(15,32,64,0.6)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 16, padding: 20
    }}>
      <p style={{ color: '#fff', fontWeight: 500, fontSize: 14, marginBottom: 16 }}>{title}</p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barSize={28}>
          <XAxis
            dataKey="date"
            tick={{ fill: '#8892a4', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => val?.slice(5) ?? val}
          />
          <YAxis
            tick={{ fill: '#8892a4', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />}
            cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="count" fill="#00D4FF"
            radius={[6, 6, 0, 0]} fillOpacity={0.85} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function PieChartCard({ data, title }) {
  return (
    <div style={{
      background: 'rgba(15,32,64,0.6)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 16, padding: 20
    }}>
      <p style={{ color: '#fff', fontWeight: 500, fontSize: 14, marginBottom: 16 }}>{title}</p>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="category"
            cx="50%" cy="50%"
            outerRadius={70}
            innerRadius={40}
            paddingAngle={3}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(v) => (
              <span style={{ color: '#8892a4', fontSize: 12 }}>{v}</span>
            )}
          />
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
