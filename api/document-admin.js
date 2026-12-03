const security = require('./_document-security');

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  try {
    const session = security.readToken(security.parseCookie(request, 'sp_document_admin'));
    if (!session || session.type !== 'admin' || session.role !== 'school_admin') return response.status(401).json({ error: 'School Admin verification required.' });
    if (request.method === 'GET') return response.status(200).json({ users: await security.listUsers() });
    if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed.' });
    const action = request.body?.action;
    if (action === 'add') {
      const email = String(request.body?.email || '').trim().toLowerCase();
      const role = String(request.body?.role || '');
      const documents = Array.isArray(request.body?.documents) ? request.body.documents.filter(id => security.getDocument(id)) : [];
      if (!email.includes('@') || !security.ROLES.has(role) || !documents.length) return response.status(400).json({ error: 'Provide a valid email, role and document permission.' });
      await security.saveUser({ email, role, documents });
      await security.logAccess({ event: 'admin_user_added', actor: session.email, email, role, documents });
    } else if (action === 'remove') {
      await security.removeUser(request.body?.email);
      await security.logAccess({ event: 'admin_user_removed', actor: session.email, email: request.body?.email });
    } else return response.status(400).json({ error: 'Unknown admin action.' });
    return response.status(200).json({ users: await security.listUsers() });
  } catch (error) {
    return response.status(503).json({ error: error.message || 'Admin access is temporarily unavailable.' });
  }
};
