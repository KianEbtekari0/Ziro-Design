const { performSync } = require('./lib/sync');

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(body));
}

function sendError(res, status, message) {
  sendJson(res, status, { success: false, error: message });
}

let syncInProgress = false;

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    });
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    sendError(res, 405, 'Method not allowed');
    return;
  }

  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.error('CRON_SECRET is not configured.');
    sendError(res, 500, 'Server misconfigured.');
    return;
  }

  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(res, 401, 'Unauthorized: Missing or invalid authorization header.');
    return;
  }

  const providedSecret = authHeader.substring(7);

  if (providedSecret !== cronSecret) {
    sendError(res, 401, 'Unauthorized: Invalid cron secret.');
    return;
  }

  if (syncInProgress) {
    sendJson(res, 200, { success: true, message: 'A synchronization is already in progress.' });
    return;
  }

  syncInProgress = true;

  try {
    const result = await performSync();
    sendJson(res, 200, result);
  } catch (error) {
    console.error('Cron sync failed:', error.message);
    sendJson(res, 200, {
      success: false,
      error: error.message || 'Synchronization failed.',
    });
  } finally {
    syncInProgress = false;
  }
};
