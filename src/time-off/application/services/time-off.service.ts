import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { TimeOffRepository } from '../../infrastructure/repositories/time-off-repository';
import { HcmClient } from 'src/time-off/infrastructure/hcm-client/hcm.client';
import { CreateTimeOffDto } from '../dto/create-time-off.dto';
import { TimeOffRequest } from '../../domain/entities/time-off-request.entity';
import { BalanceRepository } from '../../infrastructure/repositories/balance-repository';

@Injectable()
export class TimeOffService {
  constructor(
    private readonly repo: TimeOffRepository,
    private readonly hcm: HcmClient,
    private readonly balanceRepo: BalanceRepository,
  ) {}

  async create(dto: CreateTimeOffDto): Promise<TimeOffRequest> {
    const request = TimeOffRequest.create(dto);

    const localBalance = await this.balanceRepo.find(
      request.employeeId,
      request.locationId,
    );

    if (localBalance && localBalance.balance < request.days) {
      request.reject();
      await this.repo.save(request);

      throw new BadRequestException('Insufficient balance (local)');
    }

    try {
      const hcmBalance = await this.hcm.getBalance(
        request.employeeId,
        request.locationId,
      );

      if (hcmBalance < request.days) {
        request.reject();
        await this.repo.save(request);

        throw new BadRequestException('Insufficient balance (HCM)');
      }

      await this.hcm.registerTimeOff(request.employeeId, request.locationId, request.days,);

      if (localBalance) {
        localBalance.updateBalance(hcmBalance - request.days);
        await this.balanceRepo.upsert({
          employeeId: localBalance.employeeId,
          locationId: localBalance.locationId,
          balance: localBalance.balance,
        });
      }

      request.approve();
      return await this.repo.save(request);
    } catch (error) {
      if (error instanceof BadRequestException) throw error;

      request.fail();
      await this.repo.save(request);

      throw new InternalServerErrorException('Failed to process time-off request due to external dependency');
    }
  }

  async approve(id: string): Promise<TimeOffRequest> {
    const request = await this.repo.findById(id);

    request.ensurePending();

    const localBalance = await this.balanceRepo.find(
      request.employeeId,
      request.locationId,
    );

    if (localBalance && localBalance.balance < request.days) {
      request.reject();
      return this.repo.save(request);
    }

    try {
      const hcmBalance = await this.hcm.getBalance(
        request.employeeId,
        request.locationId,
      );

      if (hcmBalance < request.days) {
        request.reject();
        return this.repo.save(request);
      }

      await this.hcm.registerTimeOff(
        request.employeeId,
        request.locationId,
        request.days,
      );
      if (localBalance) {
        localBalance.updateBalance(hcmBalance - request.days);

        await this.balanceRepo.upsert({
          employeeId: localBalance.employeeId,
          locationId: localBalance.locationId,
          balance: localBalance.balance,
        });
      }
      request.approve();
      return this.repo.save(request);
    } catch (error) {
      request.fail();
      await this.repo.save(request);

      throw new InternalServerErrorException('Failed to process time-off request due to external dependency');
    }
  }

  async reject(id: string): Promise<TimeOffRequest> {
    const request = await this.repo.findById(id);

    request.ensurePending();
    request.reject();

    return this.repo.save(request);
  }

  async findAll() {
    return this.repo.findAll();
  }

  async findOne(id: string) {
    return this.repo.findById(id);
  }

  async syncBalancesFromHcm() {
    const balances = await this.hcm.getAllBalances();

    for (const b of balances) {
      await this.balanceRepo.upsert({
        employeeId: b.employeeId,
        locationId: b.locationId,
        balance: b.balance,
      });
    }

    return {
      synced: balances.length,
    };
  }
}