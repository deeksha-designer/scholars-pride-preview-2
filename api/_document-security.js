const crypto = require('crypto');

const ROLES = new Set(['parent', 'cbse_official', 'school_admin']);
const DEFAULT_DOCUMENTS = {
  'trust-deed': { title: 'Trust Deed', roles: ['cbse_official', 'school_admin'] },
  'institutional-records': { title: 'Internal institutional records', roles: ['school_admin'] }
};

function jsonEnv(name, fallback) {
  try { return JSON.parse(process.env[name] || '') } catch { return fallback }
}

function secret() {
  if (!process.env.DOCUMENT_AUTH_SECRET) throw new Error('DOCUMENT_AUTH_SECRET is not configured.');
  return process.env.DOCUMENT_AUTH_SECRET;
}

function encode(value) { return Buffer.from(JSON.stringify(value)).toString('base64url') }
function sign(value) { return crypto.createHmac('sha256', secret()).update(value).digest('base64url') }
function makeToken(payload) { const body = encode(payload); return `${body}.${sign(body)}` }
function readToken(token) {
  const [body, signature] = String(token || '').split('.');
  if (!body || !signature) return null;
  const expected = sign(body);
  if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  return payload.exp > Date.now() ? payload : null;
}

function documents() { return { ...DEFAULT_DOCUMENTS, ...jsonEnv('PROTECTED_DOCUMENTS_JSON', {}) } }
function getDocument(id) { return documents()[String(id || '')] || null }
function baseUsers() {
  const users = jsonEnv('APPROVED_DOCUMENT_USERS', []);
  return Array.isArray(users) ? users : [];
}

async function kv(command) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  const response = await fetch(`${url}/${command.map(value => encodeURIComponent(String(value))).join('/')}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error('Secure access store is unavailable.');
  return (await response.json()).result;
}

async function approvedUser(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const dynamic = await kv(['get', `sp:document-user:${normalized}`]);
  if (dynamic) return JSON.parse(dynamic);
  return baseUsers().find(user => String(user.email).toLowerCase() === normalized) || null;
}

async function listUsers() {
  const merged = new Map(baseUsers().map(user => [String(user.email).toLowerCase(), user]));
  const dynamicEmails = await kv(['smembers', 'sp:document-users']);
  for (const email of dynamicEmails || []) {
    const raw = await kv(['get', `sp:document-user:${email}`]);
    if (raw) merged.set(email, JSON.parse(raw));
  }
  return [...merged.values()].map(({ email, role, documents }) => ({ email, role, documents }));
}

async function saveUser(user) {
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) throw new Error('Admin storage is not configured.');
  const email = String(user.email).trim().toLowerCase();
  await kv(['set', `sp:document-user:${email}`, JSON.stringify({ ...user, email })]);
  await kv(['sadd', 'sp:document-users', email]);
}

async function removeUser(email) {
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) throw new Error('Admin storage is not configured.');
  const normalized = String(email).trim().toLowerCase();
  await kv(['del', `sp:document-user:${normalized}`]);
  await kv(['srem', 'sp:document-users', normalized]);
}

async function rateLimit(key, limit, seconds) {
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) return true;
  const count = Number(await kv(['incr', `sp:rate:${key}`]));
  if (count === 1) await kv(['expire', `sp:rate:${key}`, seconds]);
  return count <= limit;
}

async function logAccess(event) {
  const record = JSON.stringify({ ...event, at: new Date().toISOString() });
  console.log('[document-access]', record);
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    await kv(['lpush', 'sp:document-access-log', record]);
    await kv(['ltrim', 'sp:document-access-log', 0, 999]);
  }
}

async function sendOtp(email, otp, title) {
  if (process.env.NODE_ENV !== 'production' && process.env.DOCUMENT_TEST_OTP) return;
  if (!process.env.RESEND_API_KEY || !process.env.DOCUMENT_EMAIL_FROM) throw new Error('Email OTP delivery is not configured.');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.DOCUMENT_EMAIL_FROM, to: [email], subject: 'Scholars Pride document verification code', html: `<p>Your verification code for <strong>${title}</strong> is:</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">${otp}</p><p>This code expires in 10 minutes.</p>` })
  });
  if (!response.ok) throw new Error('Verification email could not be sent.');
}

function otpChallenge({ email, role, documentId, otp }) {
  return makeToken({ type: 'otp', email, role, documentId, otpHash: crypto.createHmac('sha256', secret()).update(otp).digest('hex'), exp: Date.now() + 10 * 60 * 1000 });
}
function verifyOtp(challenge, otp) {
  const payload = readToken(challenge);
  if (!payload || payload.type !== 'otp') return null;
  const received = crypto.createHmac('sha256', secret()).update(String(otp || '')).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(payload.otpHash), Buffer.from(received)) ? payload : null;
}
function accessToken(payload) { return makeToken({ type: 'document', ...payload, exp: Date.now() + 5 * 60 * 1000 }) }
function adminToken(payload) { return makeToken({ type: 'admin', email: payload.email, role: payload.role, exp: Date.now() + 60 * 60 * 1000 }) }
function parseCookie(request, name) { return String(request.headers.cookie || '').split(';').map(item => item.trim()).find(item => item.startsWith(`${name}=`))?.slice(name.length + 1) || '' }

module.exports = { ROLES, getDocument, approvedUser, listUsers, saveUser, removeUser, rateLimit, logAccess, sendOtp, otpChallenge, verifyOtp, accessToken, adminToken, readToken, parseCookie };
