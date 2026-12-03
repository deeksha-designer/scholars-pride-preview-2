const security = require('./_document-security');

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'private, no-store, max-age=0');
  try {
    const payload = security.readToken(request.query?.token);
    if (!payload || payload.type !== 'document') return response.status(401).json({ error: 'This secure link is invalid or expired.' });
    const document = security.getDocument(payload.documentId);
    if (!document || !document.roles.includes(payload.role) || !document.url) return response.status(404).json({ error: 'This protected document has not been published to private storage.' });
    const upstream = await fetch(document.url, { headers: document.authorization ? { Authorization: document.authorization } : {} });
    if (!upstream.ok) throw new Error('The private document could not be retrieved.');
    const bytes = Buffer.from(await upstream.arrayBuffer());
    response.setHeader('Content-Type', 'application/pdf');
    response.setHeader('Content-Disposition', `inline; filename="${payload.documentId}.pdf"`);
    await security.logAccess({ event: 'document_opened', email: payload.email, role: payload.role, documentId: payload.documentId });
    return response.status(200).send(bytes);
  } catch (error) {
    return response.status(503).json({ error: error.message || 'Document access failed.' });
  }
};
