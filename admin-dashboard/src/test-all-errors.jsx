import { useEffect, useState } from 'react'
import api from './api/client.js'

export default function FrontendErrorTest() {
  const [results, setResults] = useState([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    runAllTests()
  }, [])

  async function attempt(label, fn) {
    try {
      const res = await fn()
      setResults(p => [...p, { label, status: 'PASS', detail: JSON.stringify(res?.data).slice(0, 100) }])
    } catch (e) {
      setResults(p => [...p, {
        label,
        status: 'ERROR',
        detail: e?.response?.data?.error || e?.message || 'Unknown error'
      }])
    }
  }

  async function runAllTests() {

    // ── localStorage token tests ──
    await attempt('No token set — get issues', () => {
      localStorage.removeItem('adminToken')
      return api.get('/issues')
    })

    await attempt('Invalid token — get issues', () => {
      localStorage.setItem('adminToken', 'badtoken')
      return api.get('/issues')
    })

    await attempt('Tampered JWT — get issues', () => {
      localStorage.setItem('adminToken',
        'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6OTk5fQ.FAKE')
      return api.get('/issues')
    })

    // ── Auth endpoint errors ──
    await attempt('Login empty body', () =>
      api.post('/auth/login', {}))

    await attempt('Login wrong password', () =>
      api.post('/auth/login', { email: 'admin@civicfix.com', password: 'wrongpass' }))

    await attempt('Login non-existent user', () =>
      api.post('/auth/login', { email: 'nobody@nowhere.com', password: 'test' }))

    await attempt('Register missing fields', () =>
      api.post('/auth/register', { name: 'Test' }))

    // ── Admin route access with citizen token ──
    const loginRes = await api.post('/auth/login', {
      email: 'admin@civicfix.com', password: 'admin123'
    }).catch(() => null)

    const adminToken = loginRes?.data?.token

    await attempt('Citizen accesses admin/issues', async () => {
      // register temp citizen
      const r = await api.post('/auth/register', {
        name: 'Citizen',
        email: `citizen_${Date.now()}@test.com`,
        password: 'test1234'
      })
      localStorage.setItem('adminToken', r.data.token)
      return api.get('/admin/issues')
    })

    // ── Issues errors ──
    if (adminToken) {
      localStorage.setItem('adminToken', adminToken)
    }

    await attempt('Get non-existent issue', () =>
      api.get('/issues/999999'))

    await attempt('Get issue with string id', () =>
      api.get('/issues/notanid'))

    await attempt('Get timeline non-existent', () =>
      api.get('/issues/999999/timeline'))

    await attempt('Update non-existent issue status', () =>
      api.put('/admin/issues/999999/status', { status: 'Resolved' }))

    await attempt('Update with empty body', () =>
      api.put('/admin/issues/1/status', {}))

    // ── Network errors ──
    await attempt('Wrong base URL (network fail)', async () => {
      const { default: axios } = await import('axios')
      return axios.get('http://localhost:9999/api/issues')
    })

    // ── Data shape errors ──
    await attempt('Analytics endpoint', () =>
      api.get('/admin/analytics'))

    await attempt('Admin issues list', () =>
      api.get('/admin/issues'))

    // ── Null/undefined handling ──
    await attempt('Search with special chars', () =>
      api.get("/issues?search='; DROP TABLE issues;--"))

    await attempt('Filter invalid category', () =>
      api.get('/issues?category=DOESNOTEXIST'))

    await attempt('Filter invalid status', () =>
      api.get('/issues?status=DOESNOTEXIST'))

    // ── CORS from frontend ──
    await attempt('Direct backend call no proxy', async () => {
      const { default: axios } = await import('axios')
      return axios.get('http://localhost:3000/api/issues')
    })

    setDone(true)
  }

  const errors = results.filter(r => r.status === 'ERROR')
  const passed = results.filter(r => r.status === 'PASS')

  return (
    <div style={{
      fontFamily: 'monospace', padding: 24,
      background: '#0A1628', color: '#fff', minHeight: '100vh'
    }}>
      <h2 style={{ color: '#00D4FF' }}>CivicFix Frontend Error Test</h2>
      <p style={{ color: '#8892A4' }}>
        {done
          ? `Done — ${passed.length} passed, ${errors.length} errors`
          : 'Running tests...'}
      </p>

      {errors.length > 0 && (
        <div>
          <h3 style={{ color: '#FF6B6B' }}>
            ❌ {errors.length} Errors Found — Paste into Claude
          </h3>
          <pre style={{
            background: '#0F2040', padding: 16,
            borderRadius: 8, color: '#FF6B6B',
            whiteSpace: 'pre-wrap', wordBreak: 'break-all'
          }}>
            {errors.map((e, i) =>
              `${i + 1}. [ERROR] ${e.label}\n   ${e.detail}\n`
            ).join('\n')}
          </pre>
        </div>
      )}

      <h3 style={{ color: '#8892A4', marginTop: 24 }}>All Results</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {results.map((r, i) => (
          <div key={i} style={{
            padding: '8px 12px',
            background: r.status === 'ERROR' ? '#FF6B6B11' : '#00FF8811',
            borderLeft: `3px solid ${r.status === 'ERROR' ? '#FF6B6B' : '#00FF88'}`,
            borderRadius: 4
          }}>
            <span style={{ color: r.status === 'ERROR' ? '#FF6B6B' : '#00FF88' }}>
              {r.status === 'ERROR' ? '❌' : '✅'}
            </span>
            {' '}<strong>{r.label}</strong>
            {r.detail && (
              <span style={{ color: '#8892A4', marginLeft: 8, fontSize: 12 }}>
                {r.detail}
              </span>
            )}
          </div>
        ))}
      </div>

      {done && errors.length === 0 && (
        <div style={{
          marginTop: 32, padding: 20,
          background: '#00FF8811',
          border: '1px solid #00FF8833',
          borderRadius: 12, textAlign: 'center'
        }}>
          <p style={{ color: '#00FF88', fontSize: 18 }}>
            🎉 No errors found — backend is clean
          </p>
        </div>
      )}
    </div>
  )
}
