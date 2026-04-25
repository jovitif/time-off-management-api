import { Module } from '@nestjs/common';
import { TimeOffModule } from 'src/time-off/time-off.module';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TimeOffModule,
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true, 
    }),  
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}