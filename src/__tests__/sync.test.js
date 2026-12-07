jest.mock('../../api/lib/db', () => ({
  query: jest.fn(),
  getClient: jest.fn(),
  closePool: jest.fn(),
}));

jest.mock('../../api/lib/gumroad', () => ({
  GumroadAPIError: class GumroadAPIError extends Error {
    constructor(message, status, retryable) {
      super(message);
      this.name = 'GumroadAPIError';
      this.status = status;
      this.retryable = retryable;
    }
  },
  getProducts: jest.fn(),
  getVariantCategories: jest.fn(),
  getVariants: jest.fn(),
}));

const { query, getClient } = require('../../api/lib/db');
const { performSync } = require('../../api/lib/sync');

const mockClient = {
  query: jest.fn(),
  release: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
  getClient.mockResolvedValue(mockClient);
  mockClient.query.mockResolvedValue({ rows: [] });
});

describe('performSync', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.GUMROAD_ACCESS_TOKEN = 'test_token';
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should throw if GUMROAD_ACCESS_TOKEN is missing', async () => {
    delete process.env.GUMROAD_ACCESS_TOKEN;
    await expect(performSync()).rejects.toThrow(
      'GUMROAD_ACCESS_TOKEN is not configured.'
    );
  });

  it('should begin a transaction and rollback on error', async () => {
    mockClient.query.mockRejectedValueOnce(new Error('DB connection failed'));

    await expect(performSync()).rejects.toThrow('DB connection failed');
    expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
    expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
    expect(mockClient.release).toHaveBeenCalled();
  });
});
