import { IsString, IsInt, Min } from 'class-validator';

export class CreateTimeOffDto {
  @IsString()
  employeeId!: string;

  @IsString()
  locationId!: string;

  @IsInt()
  @Min(1)
  days!: number;
}