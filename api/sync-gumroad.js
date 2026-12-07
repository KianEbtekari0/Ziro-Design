const { performSync } = require('./lib/sync');

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Sync-Secret',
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
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Sync-Secret',
      'Access-Control-Max-Age': '86400',
    });
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendError(res, 405, 'Method not allowed');
    return;
  }

  const syncSecret = process.env.GUMROAD_SYNC_SECRET;

  if (!syncSecret) {
    console.error('GUMROAD_SYNC_SECRET is not configured.');
    sendError(res, 500, 'Server misconfigured.');
    return;
  }

  const providedSecret = req.headers['x-sync-secret'];

  if (!providedSecret || providedSecret !== syncSecret) {
    sendError(res, 401, 'Unauthorized: Invalid sync secret.');
    return;
  }

  if (syncInProgress) {
    sendError(res, 409, 'A synchronization is already in progress.');
    return;
  }

  syncInProgress = true;

  try {
    const result = await performSync();
    sendJson(res, 200, result);
  } catch (error) {
    console.error('Sync failed:', error.message);
    sendJson(res, 500, {
      success: false,
      error: error.message || 'Synchronization failed.',
    });
  } finally {
    syncInProgress = false;
  }
};
