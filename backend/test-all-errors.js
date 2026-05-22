import fetch from 'node-fetch';

const BASE = 'http://localhost:3000/api';
const errors = [];
const passed = [];

function log(label, status, body) {
  const entry = `[${status}] ${label}: ${JSON.stringify(body).slice(0, 120)}`;
  if (status >= 400 || body?.error) {
    errors.push(entry);
    console.error('❌', entry);
  } else {
    passed.push(entry);
    console.log('✅', entry);
  }
}

async function req(method, path, body, token, isMultipart = false) {
  try {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!isMultipart) headers['Content-Type'] = 'application/json';

    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? (isMultipart ? body : JSON.stringify(body)) : undefined
    });

    let data;
    try { data = await res.json(); } catch { data = { raw: 'non-json response' }; }
    return { status: res.status, data };
  } catch (e) {
    return { status: 0, data: { error: `NETWORK ERROR: ${e.message}` } };
  }
}

async function runAll() {
  console.log('\n==============================');
  console.log('  CIVICFIX ERROR FORCE TESTS  ');
  console.log('==============================\n');

  // ─── 1. SERVER HEALTH ───────────────────────────────────────────────────
  console.log('\n── HEALTH ──');
  const health = await req('GET', '/../health');
  log('Health check', health.status, health.data);

  // ─── 2. AUTH ERRORS ─────────────────────────────────────────────────────
  console.log('\n── AUTH ERRORS ──');

  // Missing fields
  const r1 = await req('POST', '/auth/register', {});
  log('Register - missing all fields', r1.status, r1.data);

  const r2 = await req('POST', '/auth/register', { name: 'Test' });
  log('Register - missing email+password', r2.status, r2.data);

  const r3 = await req('POST', '/auth/login', {});
  log('Login - missing all fields', r3.status, r3.data);

  const r4 = await req('POST', '/auth/login', { email: 'notexist@x.com', password: 'wrong' });
  log('Login - wrong credentials', r4.status, r4.data);

  const r5 = await req('POST', '/auth/login', { email: '', password: '' });
  log('Login - empty strings', r5.status, r5.data);

  // Register valid user for further tests
  const regRes = await req('POST', '/auth/register', {
    name: 'ErrorTestUser',
    email: `errtest_${Date.now()}@test.com`,
    password: 'test1234'
  });
  log('Register valid user', regRes.status, regRes.data);
  const userToken = regRes.data?.token;

  // Duplicate email
  const r6 = await req('POST', '/auth/register', {
    name: 'Dup', email: regRes.data?.user?.email, password: 'test1234'
  });
  log('Register - duplicate email', r6.status, r6.data);

  // ─── 3. AUTH MIDDLEWARE ERRORS ───────────────────────────────────────────
  console.log('\n── AUTH MIDDLEWARE ERRORS ──');

  const m1 = await req('GET', '/issues');
  log('Get issues - no token', m1.status, m1.data);

  const m2 = await req('GET', '/issues', null, 'invalidtoken123');
  log('Get issues - invalid token', m2.status, m2.data);

  const m3 = await req('GET', '/issues', null, 'Bearer faketoken');
  log('Get issues - malformed bearer', m3.status, m3.data);

  const m4 = await req('GET', '/issues', null, '');
  log('Get issues - empty token', m4.status, m4.data);

  // Expired/tampered token
  const m5 = await req('GET', '/issues', null,
    'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6OTk5fQ.TAMPERED_SIGNATURE');
  log('Get issues - tampered JWT', m5.status, m5.data);

  // ─── 4. ISSUES ERRORS ───────────────────────────────────────────────────
  console.log('\n── ISSUES ERRORS ──');

  // Missing required fields
  const i1 = await req('POST', '/issues', {}, userToken);
  log('Create issue - missing all fields', i1.status, i1.data);

  const i2 = await req('POST', '/issues', { title: 'Only title' }, userToken);
  log('Create issue - missing description+category', i2.status, i2.data);

  // Non-existent issue
  const i3 = await req('GET', '/issues/999999', null, userToken);
  log('Get issue - non-existent id', i3.status, i3.data);

  // Invalid id types
  const i4 = await req('GET', '/issues/abc', null, userToken);
  log('Get issue - string id', i4.status, i4.data);

  const i5 = await req('GET', '/issues/-1', null, userToken);
  log('Get issue - negative id', i5.status, i5.data);

  const i6 = await req('GET', '/issues/0', null, userToken);
  log('Get issue - zero id', i6.status, i6.data);

  // Timeline non-existent
  const i7 = await req('GET', '/issues/999999/timeline', null, userToken);
  log('Get timeline - non-existent issue', i7.status, i7.data);

  // Vote non-existent
  const i8 = await req('POST', '/issues/999999/vote', {}, userToken);
  log('Vote - non-existent issue', i8.status, i8.data);

  // Comment missing content
  const i9 = await req('POST', '/issues/1/comments', {}, userToken);
  log('Comment - missing content', i9.status, i9.data);

  // Comment empty content
  const i10 = await req('POST', '/issues/1/comments', { content: '' }, userToken);
  log('Comment - empty content', i10.status, i10.data);

  // SQL injection attempt in search
  const i11 = await req('GET', "/issues?search=' OR '1'='1", null, userToken);
  log('Search - SQL injection attempt', i11.status, i11.data);

  // XSS in search
  const i12 = await req('GET', '/issues?search=<script>alert(1)</script>', null, userToken);
  log('Search - XSS attempt in search', i12.status, i12.data);

  // /my route ordering check (critical bug we fixed)
  const i13 = await req('GET', '/issues/my', null, userToken);
  log('/issues/my - not treated as /:id', i13.status, i13.data);

  // ─── 5. CREATE VALID ISSUE FOR FURTHER TESTS ────────────────────────────
  console.log('\n── CREATING TEST ISSUE ──');
  const issueRes = await req('POST', '/issues', {
    title: 'Test Issue for Errors',
    description: 'This issue was created by error test script',
    category: 'Pothole',
    latitude: 12.9716,
    longitude: 77.5946,
    address: 'Bengaluru'
  }, userToken);
  log('Create valid issue', issueRes.status, issueRes.data);
  const issueId = issueRes.data?.id;

  // Double vote (toggle test)
  if (issueId) {
    const v1 = await req('POST', `/issues/${issueId}/vote`, {}, userToken);
    log('Vote issue first time', v1.status, v1.data);

    const v2 = await req('POST', `/issues/${issueId}/vote`, {}, userToken);
    log('Vote issue second time (toggle off)', v2.status, v2.data);
  }

  // ─── 6. ADMIN ERRORS ────────────────────────────────────────────────────
  console.log('\n── ADMIN ERRORS ──');

  // Citizen accessing admin routes
  const a1 = await req('GET', '/admin/issues', null, userToken);
  log('Admin issues - citizen token (should 403)', a1.status, a1.data);

  const a2 = await req('PUT', '/admin/issues/1/status', { status: 'Resolved' }, userToken);
  log('Admin update - citizen token (should 403)', a2.status, a2.data);

  const a3 = await req('GET', '/admin/analytics', null, userToken);
  log('Admin analytics - citizen token (should 403)', a3.status, a3.data);

  const a4 = await req('DELETE', '/admin/issues/1', null, userToken);
  log('Admin delete - citizen token (should 403)', a4.status, a4.data);

  // No token on admin routes
  const a5 = await req('GET', '/admin/issues');
  log('Admin issues - no token (should 401)', a5.status, a5.data);

  // Admin login
  const adminLogin = await req('POST', '/auth/login', {
    email: 'hemachandran7019@gmail.com', password: 'HemaAdmin123'
  });
  log('Admin login', adminLogin.status, adminLogin.data);
  const adminToken = adminLogin.data?.token;

  if (adminToken) {
    // Update non-existent issue
    const a6 = await req('PUT', '/admin/issues/999999/status',
      { status: 'Resolved' }, adminToken);
    log('Admin update - non-existent issue', a6.status, a6.data);

    // Delete non-existent issue
    const a7 = await req('DELETE', '/admin/issues/999999', null, adminToken);
    log('Admin delete - non-existent issue', a7.status, a7.data);

    // Invalid status value
    const a8 = await req('PUT', `/admin/issues/${issueId}/status`,
      { status: 'INVALID_STATUS' }, adminToken);
    log('Admin update - invalid status value', a8.status, a8.data);

    // Empty body update
    const a9 = await req('PUT', `/admin/issues/${issueId}/status`, {}, adminToken);
    log('Admin update - empty body', a9.status, a9.data);
  } else {
    console.log('⚠️  Admin login failed — run seed-admin.js first');
    errors.push('SETUP: Admin user not seeded — run: node seed-admin.js');
  }

  // ─── 7. EDGE CASES ──────────────────────────────────────────────────────
  console.log('\n── EDGE CASES ──');

  // Massive search string
  const e1 = await req('GET', `/issues?search=${'A'.repeat(10000)}`, null, userToken);
  log('Search - 10000 char query', e1.status, e1.data);

  // Invalid category filter
  const e2 = await req('GET', '/issues?category=NOTACATEGORY', null, userToken);
  log('Filter - invalid category (should return empty)', e2.status, e2.data);

  // Both filters combined
  const e3 = await req('GET', '/issues?category=Pothole&status=Resolved', null, userToken);
  log('Filter - category + status combined', e3.status, e3.data);

  // Non-existent route
  const e4 = await req('GET', '/nonexistent', null, userToken);
  log('GET /nonexistent route', e4.status, e4.data);

  const e5 = await req('DELETE', '/issues/1', null, userToken);
  log('DELETE on citizen route (should 404/405)', e5.status, e5.data);

  // ─── 8. CORS CHECK ──────────────────────────────────────────────────────
  console.log('\n── CORS ──');
  try {
    const corsRes = await fetch(`${BASE}/health`, {
      method: 'OPTIONS',
      headers: { Origin: 'http://malicious.com' }
    });
    log('CORS preflight from malicious origin', corsRes.status,
      { headers: corsRes.headers.get('access-control-allow-origin') });
  } catch (e) {
    log('CORS preflight', 0, { error: e.message });
  }

  // ─── 9. FINAL REPORT ────────────────────────────────────────────────────
  console.log('\n==============================');
  console.log('         FINAL REPORT         ');
  console.log('==============================');
  console.log(`✅ Passed : ${passed.length}`);
  console.log(`❌ Errors : ${errors.length}`);

  if (errors.length > 0) {
    console.log('\n── ALL ERRORS ──');
    errors.forEach((e, i) => console.log(`${i + 1}. ${e}`));
  }

  if (errors.length === 0) {
    console.log('\n🎉 All tests passed — no backend errors found');
  } else {
    console.log('\n⚠️  Paste the errors above into Claude for fixes');
  }
}

runAll();
