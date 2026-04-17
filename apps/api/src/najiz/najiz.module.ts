import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NajizAuthService } from "./najiz-auth.service";
import { NajizHttpClient } from "./najiz-http.client";
import { NajizCasesClient } from "./cases/cases.client";
import { MockCasesClient } from "./cases/cases.client.mock";
import { NajizConfig } from "./najiz.config";

export const CASES_CLIENT = Symbol("CASES_CLIENT");

@Module({
  providers: [
    NajizAuthService,
    NajizHttpClient,
    NajizCasesClient,
    MockCasesClient,
    {
      provide: CASES_CLIENT,
      inject: [ConfigService, NajizCasesClient, MockCasesClient],
      useFactory: (
        config: ConfigService,
        real: NajizCasesClient,
        mock: MockCasesClient,
      ) => {
        const cfg = config.getOrThrow<NajizConfig>("najiz");
        return cfg.useMock ? mock : real;
      },
    },
  ],
  exports: [CASES_CLIENT],
})
export class NajizModule {}
