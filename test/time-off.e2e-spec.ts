import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { HcmService } from '../src/hcm/mocks/hcm.service';
import { AppModule } from 'src/app/app.module';
import request from 'supertest';

describe('TimeOffController (e2e)', () => {
  let app: INestApplication;
  let hcmService: HcmService;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    hcmService = moduleFixture.get<HcmService>(HcmService);
  });

  afterEach(async () => {
    await app.close();
  });

  // 🟢 fluxo feliz
  it('/time-off/request (POST) - should approve request', async () => {
    hcmService.setScenario('SUCCESS');
    hcmService.setBalance('1', 'BR', 10);

    const response = await request(app.getHttpServer())
      .post('/time-off/request')
      .send({
        employeeId: '1',
        locationId: 'BR',
        days: 2,
      })
      .expect(201);

    expect(response.body.status).toBe('APPROVED');
  });

  // ❌ saldo insuficiente
  it('/time-off/request (POST) - should reject request', async () => {
    hcmService.setScenario('SUCCESS');
    hcmService.setBalance('1', 'BR', 1);

    const response = await request(app.getHttpServer())
      .post('/time-off/request')
      .send({
        employeeId: '1',
        locationId: 'BR',
        days: 5,
      })
      .expect(400);

    expect(response.body.message).toContain('Insufficient');
  });

  // 💥 erro do HCM
  it('/time-off/request (POST) - should fail on HCM error', async () => {
    hcmService.setScenario('ERROR');

    await request(app.getHttpServer())
      .post('/time-off/request')
      .send({
        employeeId: '1',
        locationId: 'BR',
        days: 2,
      })
      .expect(500);
  });

  // ⏱️ timeout
  it('/time-off/request (POST) - should fail on timeout', async () => {
    hcmService.setScenario('TIMEOUT');

    await request(app.getHttpServer())
      .post('/time-off/request')
      .send({
        employeeId: '1',
        locationId: 'BR',
        days: 2,
      })
      .expect(500);
  });

  it('/time-off (GET) - should list requests', async () => {
    const response = await request(app.getHttpServer())
      .get('/time-off')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });
});