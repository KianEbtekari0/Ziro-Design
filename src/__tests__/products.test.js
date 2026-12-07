jest.mock('../../api/lib/db', () => ({
  query: jest.fn(),
}));

const { query } = require('../../api/lib/db');

describe('Products API', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('query should be called when products endpoint is invoked', async () => {
    query.mockResolvedValue({ rows: [{ count: '1' }] });
    query.mockResolvedValueOnce({
      rows: [
        {
          gumroad_id: 'prod_1',
          name: 'Test Product',
          description: 'A test product',
          price: 2500,
          currency: 'USD',
          preview_url: 'https://example.com/image.jpg',
          permalink: 'https://gumroad.com/l/test',
          short_url: 'https://gumroad.com/l/test',
          variants: JSON.stringify(['Standard', 'Premium']),
          raw_product: JSON.stringify({}),
          is_active: true,
          synced_at: new Date().toISOString(),
        },
      ],
    });
    query.mockResolvedValueOnce({ rows: [{ variant: 'Standard' }, { variant: 'Premium' }] });

    const handler = require('../../api/products');

    const req = { method: 'GET', url: '/api/products', query: {} };
    const res = {
      writeHead: jest.fn(),
      end: jest.fn(),
    };

    await handler(req, res);

    expect(query).toHaveBeenCalled();
    expect(res.writeHead).toHaveBeenCalledWith(200, expect.any(Object));
    expect(res.end).toHaveBeenCalledWith(expect.stringContaining('"success":true'));
  });
});
