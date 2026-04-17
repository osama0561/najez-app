import type {
  CaseDetail,
  CasesSearchQuery,
  CasesSearchResult,
} from "@najez/types";

const BASE = process.env.NAJEZ_API_URL ?? "http://localhost:3000";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
  if (res.status === 404) throw new Error("غير موجود");
  if (!res.ok) throw new Error(`خطأ في الاتصال بالخدمة (${res.status})`);
  return (await res.json()) as T;
}

export function getCase(id: string): Promise<CaseDetail> {
  return get<CaseDetail>(`/api/cases/${encodeURIComponent(id)}`);
}

export function searchCases(
  q: CasesSearchQuery,
): Promise<CasesSearchResult> {
  const params = new URLSearchParams();
  if (q.nationalId) params.set("nationalId", q.nationalId);
  if (q.caseNumber) params.set("caseNumber", q.caseNumber);
  if (q.status) params.set("status", q.status);
  if (q.page) params.set("page", String(q.page));
  if (q.pageSize) params.set("pageSize", String(q.pageSize));
  return get<CasesSearchResult>(`/api/cases?${params.toString()}`);
}
