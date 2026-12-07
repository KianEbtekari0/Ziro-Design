const { query, getClient } = require('./db');
const {
  GumroadAPIError,
  getProducts,
  getVariantCategories,
  getVariants,
} = require('./gumroad');

const SYNC_STATE_ID = 1;
const MAX_CONCURRENT_PRODUCTS = 3;

function normalizeProduct(gumroadProduct) {
  return {
    gumroad_id: gumroadProduct.id,
    name: gumroadProduct.name || '',
    description: gumroadProduct.description || null,
    price: gumroadProduct.price != null ? parseInt(gumroadProduct.price, 10) || null : null,
    currency: gumroadProduct.currency || 'USD',
    preview_url: gumroadProduct.preview_url || null,
    permalink: gumroadProduct.permalink || null,
    short_url: gumroadProduct.short_url || null,
    variants: [],
    raw_product: gumroadProduct,
  };
}

async function updateSyncState(client, attemptAt, successAt, error) {
  await client.query(
    `INSERT INTO gumroad_sync_state (id, last_attempt_at, last_success_at, last_error)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO UPDATE SET
       last_attempt_at = EXCLUDED.last_attempt_at,
       last_success_at = EXCLUDED.last_success_at,
       last_error = EXCLUDED.last_error`,
    [SYNC_STATE_ID, attemptAt, successAt, error ? error.message : null]
  );
}

async function fetchProductVariantsWithRetry(accessToken, productId) {
  let categories;
  try {
    categories = await getVariantCategories(accessToken, productId);
  } catch (error) {
    if (error instanceof GumroadAPIError && !error.retryable) {
      throw error;
    }
    return null;
  }

  const allVariants = [];

  for (const category of categories || []) {
    try {
      const variants = await getVariants(accessToken, productId, category.id);
      for (const variant of variants || []) {
        if (variant.name) {
          allVariants.push(variant.name);
        }
      }
    } catch (error) {
      if (error instanceof GumroadAPIError && !error.retryable) {
        throw error;
      }
      console.error(
        `Failed to fetch variants for product ${productId}, category ${category.id}:`,
        error.message
      );
    }
  }

  return allVariants;
}

async function performSync() {
  const accessToken = process.env.GUMROAD_ACCESS_TOKEN;

  if (!accessToken) {
    throw new Error('GUMROAD_ACCESS_TOKEN is not configured.');
  }

  const attemptAt = new Date();
  const client = await getClient();

  try {
    await client.query('BEGIN');

    const rawProducts = await getProducts(accessToken);
    const gumroadIds = new Set();

    const processedProducts = [];

    for (let i = 0; i < rawProducts.length; i += MAX_CONCURRENT_PRODUCTS) {
      const batch = rawProducts.slice(i, i + MAX_CONCURRENT_PRODUCTS);

      const batchResults = await Promise.all(
        batch.map(async (gumroadProduct) => {
          const normalized = normalizeProduct(gumroadProduct);
          gumroadIds.add(normalized.gumroad_id);

          let variants;
          try {
            variants = await fetchProductVariantsWithRetry(accessToken, normalized.gumroad_id);
          } catch (error) {
            console.error(
              `Failed to fetch variants for product ${normalized.gumroad_id}:`,
              error.message
            );
            variants = null;
          }

          if (variants !== null) {
            normalized.variants = variants;
          }

          return normalized;
        })
      );

      processedProducts.push(...batchResults);
    }

    for (const product of processedProducts) {
      await client.query(
        `INSERT INTO gumroad_products (
          gumroad_id, name, description, price, currency, preview_url,
          permalink, short_url, variants, raw_product, is_active, synced_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, TRUE, NOW())
        ON CONFLICT (gumroad_id) DO UPDATE SET
          name = EXCLUDED.name,
          description = EXCLUDED.description,
          price = EXCLUDED.price,
          currency = EXCLUDED.currency,
          preview_url = EXCLUDED.preview_url,
          permalink = EXCLUDED.permalink,
          short_url = EXCLUDED.short_url,
          variants = EXCLUDED.variants,
          raw_product = EXCLUDED.raw_product,
          is_active = TRUE,
          synced_at = NOW()`,
        [
          product.gumroad_id,
          product.name,
          product.description,
          product.price,
          product.currency,
          product.preview_url,
          product.permalink,
          product.short_url,
          JSON.stringify(product.variants),
          JSON.stringify(product.raw_product),
        ]
      );
    }

    if (processedProducts.length > 0) {
      const inactiveIds = Array.from(gumroadIds);
      const placeholders = inactiveIds.map((_, i) => `$${i + 1}`).join(', ');

      await client.query(
        `UPDATE gumroad_products
         SET is_active = FALSE
         WHERE is_active = TRUE
           AND gumroad_id NOT IN (${placeholders})`,
        inactiveIds
      );
    }

    await updateSyncState(client, attemptAt, new Date(), null);
    await client.query('COMMIT');

    return {
      success: true,
      syncedCount: processedProducts.length,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    await updateSyncState(client, attemptAt, null, error);
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  performSync,
  normalizeProduct,
  SYNC_STATE_ID,
};
