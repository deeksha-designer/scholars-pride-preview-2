const crypto = require('crypto');

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ''));
  const right = Buffer.from(String(b || ''));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

module.exports = function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const configuredPassword = process.env.DOCUMENT_ACCESS_PASSWORD;
  if (!configuredPassword) return response.status(503).json({ error: 'Protected access is not configured.' });
  if (!safeEqual(request.body?.password, configuredPassword)) return response.status(401).json({ error: 'Incorrect password.' });

  const token = crypto.createHmac('sha256', configuredPassword).update('scholars-pride-protected-documents').digest('hex');
  response.setHeader('Set-Cookie', `sp_document_access=${token}; Path=/api/protected-documents; HttpOnly; Secure; SameSite=Strict; Max-Age=3600`);
  return response.status(200).json({ ok: true });
};
