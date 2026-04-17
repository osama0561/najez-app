import { Inject, Injectable } from "@nestjs/common";
import {
  CaseDetail,
  CasesSearchQuery,
  CasesSearchResult,
} from "@najez/types";
import { CASES_CLIENT } from "../najiz/najiz.module";
import { CasesClient } from "../najiz/cases/cases.client";

interface Entry<T> {
  value: T;
  expiresAtMs: number;
}

@Injectable()
export class CasesService {
  private readonly TTL_MS = 60_000;
  private readonly cache = new Map<string, Entry<unknown>>();

  constructor(@Inject(CASES_CLIENT) private readonly client: CasesClient) {}

  getCaseById(caseId: string): Promise<CaseDetail> {
    return this.cached(`case:${caseId}`, () => this.client.getCaseById(caseId));
  }

  search(query: CasesSearchQuery): Promise<CasesSearchResult> {
    const key = `search:${JSON.stringify(query)}`;
    return this.cached(key, () => this.client.search(query));
  }

  private async cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
    const now = Date.now();
    const hit = this.cache.get(key) as Entry<T> | undefined;
    if (hit && hit.expiresAtMs > now) return hit.value;
    const value = await loader();
    this.cache.set(key, { value, expiresAtMs: now + this.TTL_MS });
    return value;
  }
}
