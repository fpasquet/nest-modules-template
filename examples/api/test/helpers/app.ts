import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';

import { AppModule } from '../../src/app.module';

/**
 * Boots the real AppModule exactly as `src/main.ts` does, minus `listen()`:
 * supertest binds an ephemeral port itself from the underlying server.
 */
export async function createE2EApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();

  await app.init();
  return app;
}

export const server = (app: INestApplication): Server => app.getHttpServer() as Server;
