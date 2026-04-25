import { Injectable } from '@nestjs/common';
import { HcmService } from 'src/hcm/mocks/hcm.service'; 

@Injectable()
export class HcmClient {
  constructor(private readonly hcmService: HcmService) {}

  async getBalance(employeeId: string, locationId: string): Promise<number> {
    return this.hcmService.getBalance(employeeId, locationId);
  }

  async registerTimeOff(
    employeeId: string,
    locationId: string,
    days: number,
  ): Promise<void> {
    return this.hcmService.registerTimeOff(employeeId, locationId, days);
  }

  async getAllBalances(): Promise<
    { employeeId: string; locationId: string; balance: number }[]
  > {
    return this.hcmService.getAllBalances();
  }
}