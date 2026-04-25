import { Module } from "@nestjs/common";
import { HcmService } from "./mocks/hcm.service";

@Module({
  providers: [HcmService],
  exports: [HcmService],
})
export class HcmModule {}