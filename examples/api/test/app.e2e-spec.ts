import type { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { createE2EApp, server } from './helpers/app';

describe('Example API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createE2EApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /health', () => {
    it('responds with the health payload', async () => {
      const res = await request(server(app)).get('/health');

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: 'ok' });
    });
  });

  describe('unknown routes', () => {
    it('responds 404', async () => {
      const res = await request(server(app)).get('/does-not-exist');

      expect(res.status).toBe(404);
    });
  });
});
