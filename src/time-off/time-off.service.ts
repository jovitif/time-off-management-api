import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { TimeOffRepository } from './infrastructure/repositories/time-off-repository';
import { HcmClient } from './infrastructure/hcm-client/hcm.client';
import { CreateTimeOffDto } from './application/dto/create-time-off.dto';
import { TimeOffRequest } from './domain/entities/time-off-request.entity';

@Injectable()
export class TimeOffService {
  constructor(
    private readonly repo: TimeOffRepository,
    private readonly hcm: HcmClient,
  ) {}

  async create(dto: CreateTimeOffDto): Promise<TimeOffRequest> {
    const request = TimeOffRequest.create(dto);

    try {
      const balance = await this.hcm.getBalance(
        request.employeeId,
        request.locationId,
      );

      if (balance < request.days) {
        request.reject();
        await this.repo.save(request);
        throw new BadRequestException('Insufficient balance');
      }

      await this.hcm.registerTimeOff(
        request.employeeId,
        request.locationId,
        request.days,
      );

      request.approve();
      return this.repo.save(request);
    } catch (error) {
      if (error instanceof BadRequestException) throw error;

      request.fail();
      await this.repo.save(request);

      throw new InternalServerErrorException('HCM integration failed');
    }
  }

  async approve(id: string): Promise<TimeOffRequest> {
    const request = await this.repo.findById(id);

    request.ensurePending();

    const balance = await this.hcm.getBalance(
      request.employeeId,
      request.locationId,
    );

    if (balance < request.days) {
      request.reject();
      return this.repo.save(request);
    }

    await this.hcm.registerTimeOff(
      request.employeeId,
      request.locationId,
      request.days,
    );

    request.approve();
    return this.repo.save(request);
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
}