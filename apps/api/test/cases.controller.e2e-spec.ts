import { Test } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { ConfigModule } from "@nestjs/config";
import { CasesModule } from "../src/cases/cases.module";
import { najizConfig } from "../src/najiz/najiz.config";

describe("CasesController (mock client)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NAJIZ_USE_MOCK = "true";
    const mod = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, load: [najizConfig] }),
        CasesModule,
      ],
    }).compile();
    app = mod.createNestApplication();
    app.setGlobalPrefix("api");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/cases/:id returns a case", async () => {
    const res = await request(app.getHttpServer())
      .get("/api/cases/case-1001")
      .expect(200);
    expect(res.body.caseNumber).toBe("1445/0001");
    expect(Array.isArray(res.body.parties)).toBe(true);
  });

  it("GET /api/cases/:id 404s when missing", async () => {
    await request(app.getHttpServer())
      .get("/api/cases/does-not-exist")
      .expect(404);
  });

  it("GET /api/cases?nationalId=... lists matches", async () => {
    const res = await request(app.getHttpServer())
      .get("/api/cases")
      .query({ nationalId: "1234567890" })
      .expect(200);
    expect(res.body.total).toBe(2);
    expect(res.body.items.length).toBeGreaterThan(0);
  });
});
