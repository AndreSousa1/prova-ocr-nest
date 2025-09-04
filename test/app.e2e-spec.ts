import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import request from 'supertest';
import { Server } from 'http';

describe('App e2e', () => {
  let app: INestApplication;
  let httpServer: Server;
  let agent: ReturnType<typeof request>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    httpServer = app.getHttpServer() as unknown as Server;
    agent = request(httpServer);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET / (200)', async () => {
    await agent.get('/').expect(200);
  });
});
