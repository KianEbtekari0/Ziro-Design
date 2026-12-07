const ALLOWED_HOSTS = new Set([
  'gumroad.com',
  'www.gumroad.com',
  'assets.gumroad.com',
  'public-files.gumroad.com',
]);

function isAllowedGumroadUrl(url) {
  try {
    const parsed = new URL(url);
    return ALLOWED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(body));
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    });
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    sendJson(res, 405, { success: false, error: 'Method not allowed' });
    return;
  }

  const { url } = req.query || {};

  if (!url || typeof url !== 'string') {
    sendJson(res, 400, { success: false, error: 'Missing url parameter' });
    return;
  }

  if (!isAllowedGumroadUrl(url)) {
    sendJson(res, 403, { success: false, error: 'URL not allowed' });
    return;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ZiroDesign/1.0)',
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      sendJson(res, response.status, {
        success: false,
        error: `Upstream returned ${response.status}`,
      });
      return;
    }

    const contentType =
      response.headers.get('content-type') || 'image/jpeg';
    const buffer = await response.arrayBuffer();

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400, s-maxage=604800',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(Buffer.from(buffer));
  } catch (error) {
    if (error.name === 'AbortError') {
      sendJson(res, 504, {
        success: false,
        error: 'Upstream request timed out',
      });
    } else {
      sendJson(res, 502, {
        success: false,
        error: 'Failed to fetch image',
      });
    }
  }
};
