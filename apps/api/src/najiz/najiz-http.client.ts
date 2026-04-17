import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";
import axiosRetry from "axios-retry";
import { Agent } from "node:https";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { NajizAuthService } from "./najiz-auth.service";
import { NajizConfig } from "./najiz.config";

@Injectable()
export class NajizHttpClient {
  private readonly logger = new Logger(NajizHttpClient.name);
  private readonly axios: AxiosInstance;

  constructor(
    config: ConfigService,
    private readonly auth: NajizAuthService,
  ) {
    const cfg = config.getOrThrow<NajizConfig>("najiz");
    const httpsAgent = cfg.mtlsEnabled
      ? new Agent({
          cert: cfg.mtlsCertPath ? readFileSync(cfg.mtlsCertPath) : undefined,
          key: cfg.mtlsKeyPath ? readFileSync(cfg.mtlsKeyPath) : undefined,
          ca: cfg.mtlsCaPath ? readFileSync(cfg.mtlsCaPath) : undefined,
        })
      : undefined;

    this.axios = axios.create({
      baseURL: cfg.baseUrl,
      timeout: 15_000,
      httpsAgent,
    });

    axiosRetry(this.axios, {
      retries: 3,
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (err) => {
        const s = err.response?.status ?? 0;
        return axiosRetry.isNetworkOrIdempotentRequestError(err) || s >= 500;
      },
    });

    this.axios.interceptors.request.use(async (req) => {
      const token = await this.auth.getAccessToken();
      req.headers.set("authorization", `Bearer ${token}`);
      req.headers.set("x-request-id", randomUUID());
      return req;
    });

    this.axios.interceptors.response.use(
      (res) => res,
      (err) => {
        // Force refresh on 401 once; the next call will mint a new token
        if (err.response?.status === 401) this.auth.invalidate();
        const reqId = err.config?.headers?.["x-request-id"];
        this.logger.warn(
          `Najiz call failed: ${err.config?.method?.toUpperCase()} ${err.config?.url} -> ${err.response?.status ?? "network"} (req=${reqId})`,
        );
        return Promise.reject(err);
      },
    );
  }

  get instance(): AxiosInstance {
    return this.axios;
  }
}
