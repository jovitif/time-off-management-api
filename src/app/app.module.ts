import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TimeOffModule } from 'src/time-off/time-off.module';

@Module({
  imports: [TimeOffModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
