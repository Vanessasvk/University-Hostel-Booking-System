const request = require('supertest');
const app = require('../src/app');

describe('v1.0.0 smoke test', () => {
  it('server responds on health check', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.statusCode).toBe(404);
  });
});