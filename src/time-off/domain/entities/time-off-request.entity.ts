import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum TimeOffStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  FAILED = 'FAILED',
}

@Entity()
export class TimeOffRequest {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  employeeId!: string;

  @Column()
  locationId!: string;

  @Column('int')
  days!: number;

  @Column({
    type: 'text',
    default: TimeOffStatus.PENDING,
  })
  status!: TimeOffStatus;

  @CreateDateColumn()
  createdAt!: Date;

  static create(props: {
    employeeId: string;
    locationId: string;
    days: number;
  }) {
    const request = new TimeOffRequest();
    request.employeeId = props.employeeId;
    request.locationId = props.locationId;
    request.days = props.days;
    request.status = TimeOffStatus.PENDING;
    return request;
  }

  ensurePending() {
    if (this.status !== TimeOffStatus.PENDING) {
      throw new Error('Only pending requests can be processed');
    }
  }

  approve() {
    this.status = TimeOffStatus.APPROVED;
  }

  reject() {
    this.status = TimeOffStatus.REJECTED;
  }

  fail() {
    this.status = TimeOffStatus.FAILED;
  }
}