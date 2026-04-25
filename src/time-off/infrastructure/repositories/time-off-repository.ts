import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TimeOffRequest } from 'src/time-off/domain/entities/time-off-request.entity'; 

@Injectable()
export class TimeOffRepository {
  constructor(
    @InjectRepository(TimeOffRequest)
    private readonly repo: Repository<TimeOffRequest>,
  ) {}

  async save(request: TimeOffRequest): Promise<TimeOffRequest> {
    return this.repo.save(request);
  }

  async findAll(): Promise<TimeOffRequest[]> {
    return this.repo.find();
  }

  async findById(id: string): Promise<TimeOffRequest> {
    const request = await this.repo.findOne({ where: { id } });

    if (!request) {
      throw new NotFoundException('Time-off request not found');
    }

    return request;
  }
}