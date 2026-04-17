import { MockCasesClient } from "../src/najiz/cases/cases.client.mock";
import { NajizNotFoundError } from "../src/najiz/najiz.errors";

describe("MockCasesClient", () => {
  const client = new MockCasesClient();

  it("returns a case by id", async () => {
    const c = await client.getCaseById("case-1001");
    expect(c.caseNumber).toBe("1445/0001");
    expect(c.parties.length).toBeGreaterThan(0);
  });

  it("returns a case by case number", async () => {
    const c = await client.getCaseById("1445/0042");
    expect(c.id).toBe("case-1002");
  });

  it("throws NajizNotFoundError for unknown ids", async () => {
    await expect(client.getCaseById("missing")).rejects.toBeInstanceOf(
      NajizNotFoundError,
    );
  });

  it("filters search by nationalId", async () => {
    const r = await client.search({ nationalId: "1234567890" });
    expect(r.total).toBe(2);
    expect(r.items.every((i) => typeof i.caseNumber === "string")).toBe(true);
  });

  it("filters search by status", async () => {
    const r = await client.search({ status: "scheduled" });
    expect(r.total).toBe(1);
    expect(r.items[0].status).toBe("scheduled");
  });

  it("paginates results", async () => {
    const r = await client.search({ page: 1, pageSize: 1 });
    expect(r.items).toHaveLength(1);
    expect(r.total).toBe(2);
  });
});
