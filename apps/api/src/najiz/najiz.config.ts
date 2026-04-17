import { registerAs } from "@nestjs/config";
import { z } from "zod";

const schema = z.object({
  baseUrl: z.string().url(),
  tokenUrl: z.string().url(),
  clientId: z.string().default(""),
  clientSecret: z.string().default(""),
  scope: z.string().default("cases.read"),
  mtlsEnabled: z.boolean().default(false),
  mtlsCertPath: z.string().optional(),
  mtlsKeyPath: z.string().optional(),
  mtlsCaPath: z.string().optional(),
  useMock: z.boolean().default(true),
});

export type NajizConfig = z.infer<typeof schema>;

const truthy = (v: string | undefined) => v === "true" || v === "1";

export const najizConfig = registerAs("najiz", (): NajizConfig => {
  const parsed = schema.parse({
    baseUrl: process.env.NAJIZ_BASE_URL ?? "https://sandbox.api.najiz.sa",
    tokenUrl:
      process.env.NAJIZ_TOKEN_URL ??
      "https://sandbox.api.najiz.sa/oauth2/token",
    clientId: process.env.NAJIZ_CLIENT_ID ?? "",
    clientSecret: process.env.NAJIZ_CLIENT_SECRET ?? "",
    scope: process.env.NAJIZ_SCOPE ?? "cases.read",
    mtlsEnabled: truthy(process.env.NAJIZ_MTLS_ENABLED),
    mtlsCertPath: process.env.NAJIZ_MTLS_CERT_PATH,
    mtlsKeyPath: process.env.NAJIZ_MTLS_KEY_PATH,
    mtlsCaPath: process.env.NAJIZ_MTLS_CA_PATH,
    useMock: truthy(process.env.NAJIZ_USE_MOCK ?? "true"),
  });
  return parsed;
});
