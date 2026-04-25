import { Test, TestingModule } from '@nestjs/testing';
import { TimeOffService } from './time-off.service';
import { TimeOffRepository } from '../../infrastructure/repositories/time-off-repository';
import { HcmClient } from '../../infrastructure/hcm-client/hcm.client';
import { BalanceRepository } from '../../infrastructure/repositories/balance-repository';
import { TimeOffStatus } from '../../domain/entities/time-off-request.entity';

describe('TimeOffService', () => {
  let service: TimeOffService;
  let repo: jest.Mocked<TimeOffRepository>;
  let hcm: jest.Mocked<HcmClient>;
  let balanceRepo: jest.Mocked<BalanceRepository>;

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
        {
          provide: BalanceRepository,
          useValue: {
            find: jest.fn(),
            upsert: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(TimeOffService);
    repo = module.get(TimeOffRepository);
    hcm = module.get(HcmClient);
    balanceRepo = module.get(BalanceRepository);

    jest.clearAllMocks();
  });

  // -------------------------------
  // ✅ CREATE FLOW
  // -------------------------------

  it('should approve when balance is sufficient', async () => {
    balanceRepo.find.mockResolvedValue({
      employeeId: '1',
      locationId: 'BR',
      balance: 10,
      updateBalance: jest.fn(),
    } as any);

    hcm.getBalance.mockResolvedValue(10);
    hcm.registerTimeOff.mockResolvedValue(undefined);

    repo.save.mockImplementation(async (r) => r);

    const result = await service.create({
      employeeId: '1',
      locationId: 'BR',
      days: 2,
    });

    expect(result.status).toBe(TimeOffStatus.APPROVED);
  });

  it('should reject when HCM balance is insufficient', async () => {
    balanceRepo.find.mockResolvedValue({
      employeeId: '1',
      locationId: 'BR',
      balance: 10,
    } as any);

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

  it('should fail when HCM throws error during create', async () => {
    balanceRepo.find.mockResolvedValue(null);

    hcm.getBalance.mockRejectedValue(new Error('HCM error'));

    repo.save.mockImplementation(async (r) => r);

    await expect(
      service.create({
        employeeId: '1',
        locationId: 'BR',
        days: 2,
      }),
    ).rejects.toThrow();

    expect(repo.save).toHaveBeenCalled();
  });

  // 🔥 IMPORTANTE
  it('should not call HCM if local balance is insufficient', async () => {
    balanceRepo.find.mockResolvedValue({
      employeeId: '1',
      locationId: 'BR',
      balance: 2,
    } as any);

    repo.save.mockImplementation(async (r) => r);

    await expect(
      service.create({
        employeeId: '1',
        locationId: 'BR',
        days: 10,
      }),
    ).rejects.toThrow();

    expect(hcm.getBalance).not.toHaveBeenCalled();
    expect(hcm.registerTimeOff).not.toHaveBeenCalled();
  });

  // -------------------------------
  // ✅ APPROVE FLOW
  // -------------------------------

  it('should approve request successfully', async () => {
    const request = {
      id: '1',
      employeeId: '1',
      locationId: 'BR',
      days: 2,
      status: TimeOffStatus.PENDING,
      ensurePending: jest.fn(),
      approve: jest.fn(),
      reject: jest.fn(),
      fail: jest.fn(),
    };

    repo.findById.mockResolvedValue(request as any);

    balanceRepo.find.mockResolvedValue({
      employeeId: '1',
      locationId: 'BR',
      balance: 10,
      updateBalance: jest.fn(),
    } as any);

    hcm.getBalance.mockResolvedValue(10);
    hcm.registerTimeOff.mockResolvedValue(undefined);

    repo.save.mockImplementation(async (r) => r);

    const result = await service.approve('1');

    expect(request.approve).toHaveBeenCalled();
    expect(result.status).toBe(TimeOffStatus.APPROVED);
  });

  // 🔥 MAIS IMPORTANTE
  it('should reject on approve if HCM balance changed after creation', async () => {
    const request = {
      id: '1',
      employeeId: '1',
      locationId: 'BR',
      days: 5,
      status: TimeOffStatus.PENDING,
      ensurePending: jest.fn(),
      approve: jest.fn(),
      reject: jest.fn(),
      fail: jest.fn(),
    };

    repo.findById.mockResolvedValue(request as any);

    balanceRepo.find.mockResolvedValue({
      employeeId: '1',
      locationId: 'BR',
      balance: 10,
    } as any);

    // 🔥 HCM mudou saldo
    hcm.getBalance.mockResolvedValue(2);

    repo.save.mockImplementation(async (r) => r);

    const result = await service.approve('1');

    expect(request.reject).toHaveBeenCalled();
    expect(result.status).toBe(TimeOffStatus.REJECTED);
  });

  it('should mark request as FAILED when HCM fails during approve', async () => {
    const request = {
      id: '1',
      employeeId: '1',
      locationId: 'BR',
      days: 3,
      status: TimeOffStatus.PENDING,
      ensurePending: jest.fn(),
      approve: jest.fn(),
      reject: jest.fn(),
      fail: jest.fn(),
    };

    repo.findById.mockResolvedValue(request as any);

    balanceRepo.find.mockResolvedValue({
      employeeId: '1',
      locationId: 'BR',
      balance: 10,
    } as any);

    hcm.getBalance.mockResolvedValue(10);

    // 🔥 erro no HCM
    hcm.registerTimeOff.mockRejectedValue(new Error('HCM down'));

    repo.save.mockImplementation(async (r) => r);

    await expect(service.approve('1')).rejects.toThrow();

    expect(request.fail).toHaveBeenCalled();
  });
it('should sync balances from HCM and upsert locally', async () => {
  const hcmBalances = [
    { employeeId: 'emp1', locationId: 'BR', balance: 10 },
    { employeeId: 'emp2', locationId: 'US', balance: 5 },
  ];

  // 🔥 mock do HCM batch
  (hcm as any).getAllBalances = jest.fn().mockResolvedValue(hcmBalances);

  balanceRepo.upsert.mockResolvedValue({} as any);

  const result = await service.syncBalancesFromHcm();

  // ✔ chamou HCM
  expect(hcm.getAllBalances).toHaveBeenCalled();

  // ✔ atualizou todos os balances
  expect(balanceRepo.upsert).toHaveBeenCalledTimes(2);

  expect(balanceRepo.upsert).toHaveBeenCalledWith({
    employeeId: 'emp1',
    locationId: 'BR',
    balance: 10,
  });

  expect(balanceRepo.upsert).toHaveBeenCalledWith({
    employeeId: 'emp2',
    locationId: 'US',
    balance: 5,
  });

  // ✔ retorno correto
  expect(result).toEqual({ synced: 2 });
});
it('should handle empty batch from HCM', async () => {
  (hcm as any).getAllBalances = jest.fn().mockResolvedValue([]);

  const result = await service.syncBalancesFromHcm();

  expect(balanceRepo.upsert).not.toHaveBeenCalled();
  expect(result).toEqual({ synced: 0 });
});
});