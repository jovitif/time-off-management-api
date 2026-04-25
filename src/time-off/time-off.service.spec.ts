import { Test, TestingModule } from '@nestjs/testing';
import { TimeOffService } from './time-off.service';
import { TimeOffRepository } from './infrastructure/repositories/time-off-repository'; 
import { HcmClient } from 'src/time-off/infrastructure/hcm-client/hcm.client'; 
import { TimeOffStatus } from './domain/entities/time-off-request.entity';

describe('TimeOffService', () => {
  let service: TimeOffService;
  let repo: jest.Mocked<TimeOffRepository>;
  let hcm: jest.Mocked<HcmClient>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TimeOffService,
        {
          provide: TimeOffRepository,
          useValue: {
            save: jest.fn(),
            findById: jest.fn(),
            findAll: jest.fn(),
          },
        },
        {
          provide: HcmClient,
          useValue: {
            getBalance: jest.fn(),
            registerTimeOff: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(TimeOffService);
    repo = module.get(TimeOffRepository);
    hcm = module.get(HcmClient);
  });

  it('approves when balance is sufficient', async () => {
    hcm.getBalance.mockResolvedValue(10);

    repo.save.mockImplementation(async (r) => r);

    const result = await service.create({
      employeeId: '1',
      locationId: 'BR',
      days: 2,
    });

    expect(result.status).toBe(TimeOffStatus.APPROVED);
  });

  it('rejects when balance is insufficient', async () => {
    hcm.getBalance.mockResolvedValue(1);
    repo.save.mockImplementation(async (r) => r);

    await expect(
      service.create({
        employeeId: '1',
        locationId: 'BR',
        days: 5,
      }),
    ).rejects.toThrow();
  });

  it('fails when HCM throws', async () => {
    hcm.getBalance.mockRejectedValue(new Error());
    repo.save.mockImplementation(async (r) => r);

    await expect(
      service.create({
        employeeId: '1',
        locationId: 'BR',
        days: 2,
      }),
    ).rejects.toThrow();
  });
});