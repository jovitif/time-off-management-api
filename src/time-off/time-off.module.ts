import { Module } from '@nestjs/common';
import { TimeOffService } from './application/services/time-off.service';
import { TimeOffController } from './infrastructure/controllers/time-off.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimeOffRequest } from './domain/entities/time-off-request.entity';
import { HcmModule } from 'src/hcm/hcm.module';
import { TimeOffRepository } from './infrastructure/repositories/time-off-repository';
import { HcmClient } from './infrastructure/hcm-client/hcm.client';
import { BalanceRepository } from './infrastructure/repositories/balance-repository';
import { EmployeeBalance } from './domain/entities/employee-balance.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TimeOffRequest,EmployeeBalance]),HcmModule],
  controllers: [TimeOffController],
  providers: [TimeOffService, TimeOffRepository, BalanceRepository, HcmClient],
})
export class TimeOffModule {}
