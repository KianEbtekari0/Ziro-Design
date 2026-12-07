const { query } = require('./lib/db');

function productRowToResponse(row) {
  return {
    id: row.gumroad_id,
    name: row.name,
    description: row.description,
    price: row.price,
    currency: row.currency,
    preview_url: row.preview_url,
    permalink: row.permalink,
    short_url: row.short_url,
    variants: row.variants || [],
    raw_product: row.raw_product || {},
  };
}

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=300, s-maxage=600',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

function sendError(res, status, message) {
  sendJson(res, status, { success: false, error: message });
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
    sendError(res, 405, 'Method not allowed');
    return;
  }

  const path = req.url || '/';
  const pathParts = path.split('?')[0].split('/').filter(Boolean);

  const productsIndex = pathParts.indexOf('products');

  try {
    if (productsIndex !== -1 && productsIndex === pathParts.length - 1) {
      const page = parseInt(req.query.page, 10) || 1;
      const pageSize = parseInt(req.query.page_size, 10) || 12;
      const search = req.query.search || '';
      const category = req.query.category || '';

      const offset = (page - 1) * pageSize;
      const params = [];
      let whereConditions = ['is_active = TRUE'];
      let paramIndex = 1;

      if (search) {
        params.push(`%${search}%`);
        whereConditions.push(`name ILIKE $${paramIndex}`);
        paramIndex++;
      }

      if (category && category !== 'Discover') {
        params.push(category);
        whereConditions.push(`$${paramIndex} = ANY(variants)`);
        paramIndex++;
      }

      const whereClause = whereConditions.join(' AND ');

      const countResult = await query(
        `SELECT COUNT(*) FROM gumroad_products WHERE ${whereClause}`,
        params
      );
      const totalCount = parseInt(countResult.rows[0].count, 10);

      const allParams = [...params, pageSize, offset];
      const result = await query(
        `SELECT * FROM gumroad_products
         WHERE ${whereClause}
         ORDER BY synced_at DESC, name ASC
         LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
        allParams
      );

      const products = result.rows.map(productRowToResponse);

      const categoryResult = await query(
        `SELECT DISTINCT jsonb_array_elements_text(variants) AS variant
         FROM gumroad_products
         WHERE is_active = TRUE
         ORDER BY variant ASC`
      );
      const categories = ['Discover', ...categoryResult.rows.map((r) => r.variant)];

      sendJson(res, 200, {
        success: true,
        products,
        categories,
        pagination: {
          page,
          pageSize,
          totalCount,
          pageCount: Math.ceil(totalCount / pageSize),
        },
      });
    } else if (productsIndex !== -1 && productsIndex === pathParts.length - 2) {
      const productId = pathParts[pathParts.length - 1];

      const result = await query(
        'SELECT * FROM gumroad_products WHERE gumroad_id = $1 AND is_active = TRUE',
        [productId]
      );

      if (result.rows.length === 0) {
        sendError(res, 404, 'Product not found');
        return;
      }

      sendJson(res, 200, {
        success: true,
        product: productRowToResponse(result.rows[0]),
      });
    } else {
      sendError(res, 404, 'Not found');
    }
  } catch (error) {
    console.error('Products API error:', error.message);
    sendError(res, 500, 'Internal server error');
  }
};
