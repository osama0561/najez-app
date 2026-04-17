import { ConfigService } from "@nestjs/config";
import nock from "nock";
import { NajizAuthService } from "../src/najiz/najiz-auth.service";
import { NajizConfig } from "../src/najiz/najiz.config";
import { NajizAuthError } from "../src/najiz/najiz.errors";

const baseCfg: NajizConfig = {
  baseUrl: "https://api.test.najiz",
  tokenUrl: "https://auth.test.najiz/oauth2/token",
  clientId: "id",
  clientSecret: "secret",
  scope: "cases.read",
  mtlsEnabled: false,
  useMock: false,
};

const makeService = (overrides: Partial<NajizConfig> = {}) => {
  const cfg = { ...baseCfg, ...overrides };
  const config = {
    getOrThrow: jest.fn().mockReturnValue(cfg),
  } as unknown as ConfigService;
  return new NajizAuthService(config);
};

describe("NajizAuthService", () => {
  afterEach(() => {
    nock.cleanAll();
  });

  it("fetches and caches an access token", async () => {
    const scope = nock("https://auth.test.najiz")
      .post("/oauth2/token")
      .reply(200, { access_token: "tok-1", expires_in: 3600 });

    const svc = makeService();
    const t1 = await svc.getAccessToken();
    const t2 = await svc.getAccessToken();
    expect(t1).toBe("tok-1");
    expect(t2).toBe("tok-1");
    expect(scope.isDone()).toBe(true);
  });

  it("refetches after invalidate()", async () => {
    nock("https://auth.test.najiz")
      .post("/oauth2/token")
      .reply(200, { access_token: "tok-a", expires_in: 3600 })
      .post("/oauth2/token")
      .reply(200, { access_token: "tok-b", expires_in: 3600 });

    const svc = makeService();
    expect(await svc.getAccessToken()).toBe("tok-a");
    svc.invalidate();
    expect(await svc.getAccessToken()).toBe("tok-b");
  });

  it("throws NajizAuthError on 401", async () => {
    nock("https://auth.test.najiz")
      .post("/oauth2/token")
      .reply(401, { error: "invalid_client" });

    const svc = makeService();
    await expect(svc.getAccessToken()).rejects.toBeInstanceOf(NajizAuthError);
  });

  it("throws when credentials are missing", async () => {
    const svc = makeService({ clientId: "", clientSecret: "" });
    await expect(svc.getAccessToken()).rejects.toBeInstanceOf(NajizAuthError);
  });

  it("dedupes concurrent token requests", async () => {
    const scope = nock("https://auth.test.najiz")
      .post("/oauth2/token")
      .reply(200, { access_token: "tok-once", expires_in: 3600 });

    const svc = makeService();
    const [a, b, c] = await Promise.all([
      svc.getAccessToken(),
      svc.getAccessToken(),
      svc.getAccessToken(),
    ]);
    expect([a, b, c]).toEqual(["tok-once", "tok-once", "tok-once"]);
    expect(scope.isDone()).toBe(true);
  });
});
