import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { TimeOffService } from '../../application/services/time-off.service';
import { CreateTimeOffDto } from '../../application/dto/create-time-off.dto';

@Controller('time-off')
export class TimeOffController {
  constructor(private readonly service: TimeOffService) {}

  @Post('request')
  create(@Body() dto: CreateTimeOffDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post(':id/approve')
  approve(@Param('id') id: string) {
    return this.service.approve(id);
  }

  @Post(':id/reject')
  reject(@Param('id') id: string) {
    return this.service.reject(id);
  }

  @Post('hcm/sync')
  syncBalances() {
    return this.service.syncBalancesFromHcm();
  }
}