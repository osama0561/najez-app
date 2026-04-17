export type CaseStatus =
  | "open"
  | "in_review"
  | "scheduled"
  | "ruled"
  | "closed"
  | "cancelled";

export interface CaseParty {
  nationalId: string;
  name: string;
  role: "plaintiff" | "defendant" | "representative" | "other";
}

export interface CaseHearing {
  id: string;
  scheduledAt: string;
  courtName: string;
  room?: string;
  notes?: string;
}

export interface CaseSummary {
  id: string;
  caseNumber: string;
  subject: string;
  status: CaseStatus;
  courtName: string;
  filedAt: string;
  lastUpdatedAt: string;
}

export interface CaseDetail extends CaseSummary {
  parties: CaseParty[];
  hearings: CaseHearing[];
  rulingSummary?: string;
}

export interface CasesSearchQuery {
  nationalId?: string;
  caseNumber?: string;
  status?: CaseStatus;
  page?: number;
  pageSize?: number;
}

export interface CasesSearchResult {
  items: CaseSummary[];
  total: number;
  page: number;
  pageSize: number;
}
