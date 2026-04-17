import { Module } from "@nestjs/common";
import { NajizModule } from "../najiz/najiz.module";
import { CasesController } from "./cases.controller";
import { CasesService } from "./cases.service";

@Module({
  imports: [NajizModule],
  controllers: [CasesController],
  providers: [CasesService],
})
export class CasesModule {}
