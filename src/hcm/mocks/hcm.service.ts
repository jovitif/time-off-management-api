// hcm.service.ts
import { Injectable } from '@nestjs/common';

type Scenario =
  | 'SUCCESS'
  | 'INSUFFICIENT_BALANCE'
  | 'ERROR'
  | 'TIMEOUT';

@Injectable()
export class HcmService {
  private scenario: Scenario = 'SUCCESS';

  private balances = new Map<string, number>();

  setScenario(scenario: Scenario) {
    this.scenario = scenario;
  }

  setBalance(employeeId: string, locationId: string, value: number) {
    const key = this.getKey(employeeId, locationId);
    this.balances.set(key, value);
  }

  async getBalance(employeeId: string, locationId: string): Promise<number> {
    await this.simulateDelay();

    if (this.scenario === 'ERROR') {
      throw new Error('HCM error');
    }

    if (this.scenario === 'TIMEOUT') {
      return this.simulateTimeout();
    }

    const key = this.getKey(employeeId, locationId);
    return this.balances.get(key) ?? 10;
  }

  async registerTimeOff(
    employeeId: string,
    locationId: string,
    days: number,
  ): Promise<void> {
    await this.simulateDelay();

    if (this.scenario === 'ERROR') {
      throw new Error('HCM failure during register');
    }

    if (this.scenario === 'TIMEOUT') {
      return this.simulateTimeout();
    }

    const key = this.getKey(employeeId, locationId);
    const current = this.balances.get(key) ?? 10;

    if (this.scenario === 'INSUFFICIENT_BALANCE' || current < days) {
      throw new Error('Insufficient balance from HCM');
    }

    this.balances.set(key, current - days);
  }

  async getAllBalances(): Promise<
    { employeeId: string; locationId: string; balance: number }[]
  > {
    await this.simulateDelay();

    return Array.from(this.balances.entries()).map(([key, value]) => {
      const [employeeId, locationId] = key.split(':');
      return { employeeId, locationId, balance: value };
    });
  }
  
  private getKey(employeeId: string, locationId: string) {
    return `${employeeId}:${locationId}`;
  }

  private async simulateDelay() {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  private async simulateTimeout(): Promise<never> {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error('HCM timeout')), 300),
    );
  }
}