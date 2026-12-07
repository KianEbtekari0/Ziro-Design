const GUMROAD_API_BASE = 'https://api.gumroad.com/v2';

class GumroadAPIError extends Error {
  constructor(message, status, retryable = false) {
    super(message);
    this.name = 'GumroadAPIError';
    this.status = status;
    this.retryable = retryable;
  }
}

function isRetryableError(error) {
  if (error instanceof GumroadAPIError) {
    return error.retryable;
  }

  if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'EAI_AGAIN') {
    return true;
  }

  return false;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options, maxRetries = 3, baseDelay = 1000) {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.status === 429) {
        const retryAfter = response.headers.get('retry-after');
        const delay = retryAfter ? parseInt(retryAfter, 10) * 1000 : baseDelay * 2 ** attempt;
        lastError = new GumroadAPIError(
          `Gumroad API rate limited (429). Retry after ${delay}ms`,
          429,
          true
        );
        await sleep(delay);
        continue;
      }

      if (response.status === 401 || response.status === 403) {
        const body = await response.text().catch(() => '');
        throw new GumroadAPIError(
          `Gumroad API authentication failed (${response.status}): ${body}`,
          response.status,
          false
        );
      }

      if (response.status >= 500) {
        const delay = baseDelay * 2 ** attempt;
        lastError = new GumroadAPIError(
          `Gumroad API server error (${response.status})`,
          response.status,
          true
        );
        await sleep(delay);
        continue;
      }

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new GumroadAPIError(
          `Gumroad API request failed (${response.status}): ${body}`,
          response.status,
          false
        );
      }

      return await response.json();
    } catch (error) {
      if (error.name === 'AbortError') {
        lastError = new GumroadAPIError('Gumroad API request timed out', 408, true);
      } else if (error instanceof GumroadAPIError) {
        lastError = error;
      } else {
        lastError = new GumroadAPIError(error.message || 'Gumroad API request failed', 0, true);
      }

      if (attempt < maxRetries && isRetryableError(lastError)) {
        await sleep(baseDelay * 2 ** attempt);
        continue;
      }

      throw lastError;
    }
  }

  throw lastError;
}

async function getProducts(accessToken) {
  const url = `${GUMROAD_API_BASE}/products?access_token=${encodeURIComponent(accessToken)}`;
  const data = await fetchWithRetry(url, { method: 'GET' });

  if (!data.success) {
    throw new GumroadAPIError(data.message || 'Failed to fetch products', 0, false);
  }

  return data.products || [];
}

async function getVariantCategories(accessToken, productId) {
  const url = `${GUMROAD_API_BASE}/products/${encodeURIComponent(productId)}/variant_categories?access_token=${encodeURIComponent(accessToken)}`;
  const data = await fetchWithRetry(url, { method: 'GET' });

  if (!data.success) {
    throw new GumroadAPIError(data.message || 'Failed to fetch variant categories', 0, false);
  }

  return data.variant_categories || [];
}

async function getVariants(accessToken, productId, categoryId) {
  const url = `${GUMROAD_API_BASE}/products/${encodeURIComponent(productId)}/variant_categories/${encodeURIComponent(categoryId)}/variants?access_token=${encodeURIComponent(accessToken)}`;
  const data = await fetchWithRetry(url, { method: 'GET' });

  if (!data.success) {
    throw new GumroadAPIError(data.message || 'Failed to fetch variants', 0, false);
  }

  return data.variants || [];
}

module.exports = {
  GumroadAPIError,
  getProducts,
  getVariantCategories,
  getVariants,
};
