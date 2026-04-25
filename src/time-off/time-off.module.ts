import { Module } from '@nestjs/common';
import { TimeOffService } from './time-off.service';
import { TimeOffController } from './time-off.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimeOffRequest } from './domain/entities/time-off-request.entity';
import { HcmModule } from 'src/hcm/hcm.module';

@Module({
  imports: [TypeOrmModule.forFeature([TimeOffRequest]),HcmModule],
  controllers: [TimeOffController],
  providers: [TimeOffService],
})
export class TimeOffModule {}
