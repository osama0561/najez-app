import { Injectable, Logger } from "@nestjs/common";
import { AxiosError } from "axios";
import {
  CaseDetail,
  CasesSearchQuery,
  CasesSearchResult,
} from "@najez/types";
import { NajizHttpClient } from "../najiz-http.client";
import { NajizNotFoundError, NajizError } from "../najiz.errors";
import {
  najizCaseDetailSchema,
  najizCasesSearchResponseSchema,
} from "./cases.schemas";

export interface CasesClient {
  getCaseById(caseId: string): Promise<CaseDetail>;
  search(query: CasesSearchQuery): Promise<CasesSearchResult>;
}

/**
 * Real Najiz Cases client. Endpoint paths use placeholders that match the
 * shape documented for the Najiz API catalog; finalize once the entity is
 * onboarded and the production OpenAPI spec is available.
 */
@Injectable()
export class NajizCasesClient implements CasesClient {
  private readonly logger = new Logger(NajizCasesClient.name);

  constructor(private readonly http: NajizHttpClient) {}

  async getCaseById(caseId: string): Promise<CaseDetail> {
    try {
      const res = await this.http.instance.get(`/cases/v1/cases/${encodeURIComponent(caseId)}`);
      return najizCaseDetailSchema.parse(res.data);
    } catch (err) {
      if ((err as AxiosError).response?.status === 404) {
        throw new NajizNotFoundError(`Case ${caseId} not found`);
      }
      throw new NajizError(`Failed to fetch case ${caseId}`, err);
    }
  }

  async search(query: CasesSearchQuery): Promise<CasesSearchResult> {
    try {
      const res = await this.http.instance.get(`/cases/v1/cases`, {
        params: {
          nationalId: query.nationalId,
          caseNumber: query.caseNumber,
          status: query.status,
          page: query.page ?? 1,
          pageSize: query.pageSize ?? 20,
        },
      });
      return najizCasesSearchResponseSchema.parse(res.data);
    } catch (err) {
      throw new NajizError("Failed to search cases", err);
    }
  }
}
