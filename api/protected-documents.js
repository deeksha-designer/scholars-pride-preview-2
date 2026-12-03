const crypto = require('crypto');

module.exports = function handler(request, response) {
  const configuredPassword = process.env.DOCUMENT_ACCESS_PASSWORD;
  if (!configuredPassword) return response.status(503).json({ error: 'Protected access is not configured.' });

  const expected = crypto.createHmac('sha256', configuredPassword).update('scholars-pride-protected-documents').digest('hex');
  const cookie = String(request.headers.cookie || '').split(';').map(value => value.trim()).find(value => value.startsWith('sp_document_access='));
  const received = cookie?.split('=')[1] || '';
  const valid = received.length === expected.length && crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected));
  if (!valid) return response.status(401).json({ error: 'Authorised access required.' });

  response.setHeader('Cache-Control', 'private, no-store');
  return response.status(200).json({ documents: [] });
};
