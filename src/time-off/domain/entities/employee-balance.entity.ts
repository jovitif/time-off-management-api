import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

@Entity()
@Unique(['employeeId', 'locationId'])
export class EmployeeBalance {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  employeeId!: string;

  @Column()
  locationId!: string;

  @Column('int')
  balance!: number;

  static create(props: {
    employeeId: string;
    locationId: string;
    balance: number;
  }) {
    const entity = new EmployeeBalance();
    entity.employeeId = props.employeeId;
    entity.locationId = props.locationId;
    entity.balance = props.balance;
    return entity;
  }

  updateBalance(newBalance: number) {
    this.balance = newBalance;
  }
}