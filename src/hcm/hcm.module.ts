import { Module } from "@nestjs/common";
import { HcmService } from "./mocks/hcm.service";
import { HcmController } from "./infrastructure/controllers/hcm.controller";

@Module({
  controllers: [HcmController],
  providers: [HcmService],
  exports: [HcmService],
})
export class HcmModule {}