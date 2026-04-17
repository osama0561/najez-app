import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosError } from "axios";
import { z } from "zod";
import { NajizConfig } from "./najiz.config";
import { NajizAuthError } from "./najiz.errors";

const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().int().positive(),
  token_type: z.string().optional(),
  scope: z.string().optional(),
});

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

@Injectable()
export class NajizAuthService {
  private readonly logger = new Logger(NajizAuthService.name);
  private cache: CachedToken | null = null;
  private inflight: Promise<string> | null = null;

  constructor(private readonly config: ConfigService) {}

  private cfg(): NajizConfig {
    return this.config.getOrThrow<NajizConfig>("najiz");
  }

  async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.cache && this.cache.expiresAtMs > now) {
      return this.cache.accessToken;
    }
    if (this.inflight) return this.inflight;
    this.inflight = this.fetchToken().finally(() => {
      this.inflight = null;
    });
    return this.inflight;
  }

  private async fetchToken(): Promise<string> {
    const cfg = this.cfg();
    if (!cfg.clientId || !cfg.clientSecret) {
      throw new NajizAuthError(
        "Najiz client credentials are not configured (NAJIZ_CLIENT_ID / NAJIZ_CLIENT_SECRET)",
      );
    }
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      scope: cfg.scope,
    });
    try {
      const res = await axios.post(cfg.tokenUrl, body.toString(), {
        headers: { "content-type": "application/x-www-form-urlencoded" },
        timeout: 10_000,
      });
      const parsed = tokenResponseSchema.parse(res.data);
      // Refresh slightly before real expiry to avoid race conditions
      const ttlMs = Math.max(parsed.expires_in - 30, 30) * 1000;
      this.cache = {
        accessToken: parsed.access_token,
        expiresAtMs: Date.now() + ttlMs,
      };
      this.logger.log(
        `Obtained Najiz token, expires in ${Math.round(ttlMs / 1000)}s`,
      );
      return parsed.access_token;
    } catch (err) {
      const status = (err as AxiosError).response?.status;
      throw new NajizAuthError(
        `Failed to obtain Najiz token${status ? ` (HTTP ${status})` : ""}`,
        err,
      );
    }
  }

  invalidate(): void {
    this.cache = null;
  }
}
