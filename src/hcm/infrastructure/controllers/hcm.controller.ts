import { Body, Controller, Get, Post } from '@nestjs/common';
import { HcmService } from 'src/hcm/mocks/hcm.service';

@Controller('hcm')
export class HcmController {
  constructor(private readonly hcmService: HcmService) {}

  @Post('set-balance')
  setBalance(
    @Body()
    body: {
      employeeId: string;
      locationId: string;
      balance: number;
    },
  ) {
    const { employeeId, locationId, balance } = body;

    this.hcmService.setBalance(employeeId, locationId, balance);

    return {
      message: 'Balance updated',
    };
  }

  @Post('set-scenario')
  setScenario(
    @Body()
    body: {
      scenario: 'SUCCESS' | 'INSUFFICIENT_BALANCE' | 'ERROR' | 'TIMEOUT';
    },
  ) {
    this.hcmService.setScenario(body.scenario);

    return {
      message: `Scenario set to ${body.scenario}`,
    };
  }

  @Get('balances')
  async getAll() {
    const balances = await this.hcmService.getAllBalances();

    return balances;
  }
}