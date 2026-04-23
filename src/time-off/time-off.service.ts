import { Injectable } from '@nestjs/common';
import { CreateTimeOffDto } from './dto/create-time-off.dto';
import { UpdateTimeOffDto } from './dto/update-time-off.dto';

@Injectable()
export class TimeOffService {
  create(createTimeOffDto: CreateTimeOffDto) {
    return 'This action adds a new timeOff';
  }

  findAll() {
    return `This action returns all timeOff`;
  }

  findOne(id: number) {
    return `This action returns a #${id} timeOff`;
  }

  update(id: number, updateTimeOffDto: UpdateTimeOffDto) {
    return `This action updates a #${id} timeOff`;
  }

  remove(id: number) {
    return `This action removes a #${id} timeOff`;
  }
}
