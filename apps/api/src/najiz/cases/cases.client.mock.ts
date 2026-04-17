import { Injectable } from "@nestjs/common";
import {
  CaseDetail,
  CasesSearchQuery,
  CasesSearchResult,
} from "@najez/types";
import { NajizNotFoundError } from "../najiz.errors";
import { CasesClient } from "./cases.client";

const FIXTURES: CaseDetail[] = [
  {
    id: "case-1001",
    caseNumber: "1445/0001",
    subject: "نزاع تجاري",
    status: "scheduled",
    courtName: "المحكمة التجارية بالرياض",
    filedAt: "2025-12-01T10:00:00Z",
    lastUpdatedAt: "2026-04-10T08:30:00Z",
    parties: [
      { nationalId: "1234567890", name: "شركة الأمل", role: "plaintiff" },
      { nationalId: "0987654321", name: "شركة النور", role: "defendant" },
    ],
    hearings: [
      {
        id: "h-1",
        scheduledAt: "2026-05-12T09:00:00Z",
        courtName: "المحكمة التجارية بالرياض",
        room: "قاعة 3",
      },
    ],
  },
  {
    id: "case-1002",
    caseNumber: "1445/0042",
    subject: "مطالبة مالية",
    status: "open",
    courtName: "المحكمة العامة بجدة",
    filedAt: "2026-01-15T11:00:00Z",
    lastUpdatedAt: "2026-04-01T12:00:00Z",
    parties: [
      { nationalId: "1234567890", name: "محمد أحمد", role: "plaintiff" },
    ],
    hearings: [],
  },
];

@Injectable()
export class MockCasesClient implements CasesClient {
  async getCaseById(caseId: string): Promise<CaseDetail> {
    const found = FIXTURES.find(
      (c) => c.id === caseId || c.caseNumber === caseId,
    );
    if (!found) throw new NajizNotFoundError(`Case ${caseId} not found`);
    return found;
  }

  async search(query: CasesSearchQuery): Promise<CasesSearchResult> {
    const matches = FIXTURES.filter((c) => {
      if (query.caseNumber && c.caseNumber !== query.caseNumber) return false;
      if (query.status && c.status !== query.status) return false;
      if (
        query.nationalId &&
        !c.parties.some((p) => p.nationalId === query.nationalId)
      ) {
        return false;
      }
      return true;
    });
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const start = (page - 1) * pageSize;
    return {
      items: matches.slice(start, start + pageSize).map(({ parties, hearings, rulingSummary, ...summary }) => summary),
      total: matches.length,
      page,
      pageSize,
    };
  }
}
