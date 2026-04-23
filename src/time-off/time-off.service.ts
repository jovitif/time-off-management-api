import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TimeOffRequest, TimeOffStatus } from './entities/time-off-request.entity';
import { CreateTimeOffDto } from './dto/create-time-off.dto';

@Injectable()
export class TimeOffService {
  constructor(
    @InjectRepository(TimeOffRequest)
    private repo: Repository<TimeOffRequest>,
  ) {}

  async create(dto: CreateTimeOffDto): Promise<TimeOffRequest> {
    const request = this.repo.create({
      ...dto,
      status: TimeOffStatus.PENDING,
    });

    return this.repo.save(request);
  }

  async findAll(): Promise<TimeOffRequest[]> {
    return this.repo.find();
  }
}