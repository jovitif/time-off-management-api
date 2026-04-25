import { Module } from '@nestjs/common';
import { TimeOffModule } from 'src/time-off/time-off.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeBalance } from 'src/time-off/domain/entities/employee-balance.entity';
import { TimeOffRequest } from 'src/time-off/domain/entities/time-off-request.entity';

@Module({
  imports: [
    TimeOffModule,
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      entities: [TimeOffRequest, EmployeeBalance],
      synchronize: true, 
    }),  
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}