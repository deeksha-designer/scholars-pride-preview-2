const crypto = require('crypto');
const security = require('./_document-security');

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed.' });
  try {
    const action = request.body?.action;
    const ip = String(request.headers['x-forwarded-for'] || request.socket?.remoteAddress || 'unknown').split(',')[0];
    if (action === 'request-otp') {
      const email = String(request.body?.email || '').trim().toLowerCase();
      const role = String(request.body?.role || '');
      const documentId = String(request.body?.documentId || '');
      const document = security.getDocument(documentId);
      if (!document || !security.ROLES.has(role)) return response.status(400).json({ error: 'Choose a valid document and role.' });
      if (!await security.rateLimit(`otp:${ip}:${email}`, 5, 900)) return response.status(429).json({ error: 'Too many code requests. Please try again later.' });
      const user = await security.approvedUser(email);
      const userRoles = user ? (Array.isArray(user.roles) ? user.roles : [user.role]) : [];
      const permitted = user && userRoles.includes(role) && (user.documents || []).includes(documentId) && document.roles.includes(role);
      if (!permitted) {
        await security.logAccess({ event: 'otp_denied', email, role, documentId, ip });
        return response.status(403).json({ error: 'This email is not approved for the selected role and document.' });
      }
      const otp = process.env.NODE_ENV !== 'production' && process.env.DOCUMENT_TEST_OTP ? String(process.env.DOCUMENT_TEST_OTP) : String(crypto.randomInt(100000, 1000000));
      await security.sendOtp(email, otp, document.title);
      await security.logAccess({ event: 'otp_sent', email, role, documentId, ip });
      return response.status(200).json({ challenge: security.otpChallenge({ email, role, documentId, otp }), expiresIn: 600 });
    }
    if (action === 'verify-otp') {
      if (!await security.rateLimit(`verify:${ip}`, 12, 900)) return response.status(429).json({ error: 'Too many verification attempts. Please try again later.' });
      const payload = security.verifyOtp(request.body?.challenge, request.body?.otp);
      if (!payload) return response.status(401).json({ error: 'The code is invalid or expired.' });
      const user = await security.approvedUser(payload.email);
      const userRoles = user ? (Array.isArray(user.roles) ? user.roles : [user.role]) : [];
      if (!user || !userRoles.includes(payload.role) || !(user.documents || []).includes(payload.documentId)) return response.status(403).json({ error: 'Document permission is no longer active.' });
      const token = security.accessToken({ email: payload.email, role: payload.role, documentId: payload.documentId });
      if (payload.role === 'school_admin') response.setHeader('Set-Cookie', `sp_document_admin=${security.adminToken(payload)}; Path=/api/document-admin; HttpOnly; Secure; SameSite=Strict; Max-Age=3600`);
      await security.logAccess({ event: 'otp_verified', email: payload.email, role: payload.role, documentId: payload.documentId, ip });
      return response.status(200).json({ openUrl: `/api/document-file?token=${encodeURIComponent(token)}`, admin: payload.role === 'school_admin' });
    }
    return response.status(400).json({ error: 'Unknown action.' });
  } catch (error) {
    return response.status(503).json({ error: error.message || 'Secure document access is temporarily unavailable.' });
  }
};
