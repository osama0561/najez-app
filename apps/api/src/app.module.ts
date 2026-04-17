import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { NajizModule } from "./najiz/najiz.module";
import { CasesModule } from "./cases/cases.module";
import { najizConfig } from "./najiz/najiz.config";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [najizConfig],
    }),
    NajizModule,
    CasesModule,
  ],
})
export class AppModule {}
