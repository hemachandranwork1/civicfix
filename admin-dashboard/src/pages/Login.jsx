import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import api from '../api/client.js'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      if (data.user.role !== 'admin') {
        toast.error('Admin access only')
        return
      }
      localStorage.setItem('adminToken', data.token)
      navigate('/')
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED') {
        toast.error('Cannot reach server — is backend running on port 3000?')
      } else {
        toast.error(err.response?.data?.error || 'Invalid credentials')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0A1628',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
    }}>
      <div style={{
        width: '100%', maxWidth: 380,
        background: 'rgba(15,32,64,0.6)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 20, padding: 32
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14, margin: '0 auto 12px',
            background: 'linear-gradient(135deg,#00D4FF,#00FF88)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22
          }}>⚡</div>
          <h1 style={{ color: '#fff', margin: 0, fontSize: 20, fontWeight: 600 }}>
            CivicFix Admin
          </h1>
          <p style={{ color: '#8892A4', margin: '4px 0 0', fontSize: 14 }}>
            Sign in to your portal
          </p>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="email" placeholder="Admin email" required
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12, padding: '12px 16px',
              color: '#fff', fontSize: 14, outline: 'none', width: '100%',
              boxSizing: 'border-box'
            }}
          />
          <input
            type="password" placeholder="Password" required
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12, padding: '12px 16px',
              color: '#fff', fontSize: 14, outline: 'none', width: '100%',
              boxSizing: 'border-box'
            }}
          />
          <button
            type="submit" disabled={loading}
            style={{
              padding: '13px', borderRadius: 12, border: 'none', cursor: 'pointer',
              background: 'linear-gradient(90deg,#00D4FF,#00FF88)',
              color: '#0A1628', fontWeight: 600, fontSize: 15,
              opacity: loading ? 0.6 : 1, marginTop: 4
            }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
