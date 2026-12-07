jest.mock('../../api/lib/sync', () => ({
  performSync: jest.fn(),
}));

const { performSync } = require('../../api/lib/sync');

describe('Sync Gumroad API', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    process.env.GUMROAD_SYNC_SECRET = 'test_secret';
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should reject requests without valid sync secret', async () => {
    const handler = require('../../api/sync-gumroad');

    const req = {
      method: 'POST',
      headers: {},
    };
    const res = {
      writeHead: jest.fn(),
      end: jest.fn(),
    };

    await handler(req, res);

    expect(res.writeHead).toHaveBeenCalledWith(401, expect.any(Object));
    expect(performSync).not.toHaveBeenCalled();
  });

  it('should call performSync with valid secret', async () => {
    performSync.mockResolvedValue({ success: true, syncedCount: 5 });

    const handler = require('../../api/sync-gumroad');

    const req = {
      method: 'POST',
      headers: { 'x-sync-secret': 'test_secret' },
    };
    const res = {
      writeHead: jest.fn(),
      end: jest.fn(),
    };

    await handler(req, res);

    expect(performSync).toHaveBeenCalled();
    expect(res.writeHead).toHaveBeenCalledWith(200, expect.any(Object));
  });

  it('should return 405 for non-POST methods', async () => {
    const handler = require('../../api/sync-gumroad');

    const req = { method: 'GET', headers: {} };
    const res = {
      writeHead: jest.fn(),
      end: jest.fn(),
    };

    await handler(req, res);

    expect(res.writeHead).toHaveBeenCalledWith(405, expect.any(Object));
  });
});
