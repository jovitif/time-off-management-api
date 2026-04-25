import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeBalance } from '../../domain/entities/employee-balance.entity';

@Injectable()
export class BalanceRepository {
  constructor(
    @InjectRepository(EmployeeBalance)
    private readonly repo: Repository<EmployeeBalance>,
  ) {}

  async find(employeeId: string, locationId: string) {
    return this.repo.findOne({
      where: { employeeId, locationId },
    });
  }

  async upsert(data: {
    employeeId: string;
    locationId: string;
    balance: number;
  }) {
    const existing = await this.find(data.employeeId, data.locationId);

    if (existing) {
      existing.updateBalance(data.balance);
      return this.repo.save(existing);
    }

    const created = EmployeeBalance.create(data);
    return this.repo.save(created);
  }

  async findAll() {
    return this.repo.find();
  }
}