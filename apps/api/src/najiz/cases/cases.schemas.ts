import { z } from "zod";

export const najizCaseStatusSchema = z.enum([
  "open",
  "in_review",
  "scheduled",
  "ruled",
  "closed",
  "cancelled",
]);

export const najizCasePartySchema = z.object({
  nationalId: z.string(),
  name: z.string(),
  role: z.enum(["plaintiff", "defendant", "representative", "other"]),
});

export const najizCaseHearingSchema = z.object({
  id: z.string(),
  scheduledAt: z.string(),
  courtName: z.string(),
  room: z.string().optional(),
  notes: z.string().optional(),
});

export const najizCaseSummarySchema = z.object({
  id: z.string(),
  caseNumber: z.string(),
  subject: z.string(),
  status: najizCaseStatusSchema,
  courtName: z.string(),
  filedAt: z.string(),
  lastUpdatedAt: z.string(),
});

export const najizCaseDetailSchema = najizCaseSummarySchema.extend({
  parties: z.array(najizCasePartySchema),
  hearings: z.array(najizCaseHearingSchema),
  rulingSummary: z.string().optional(),
});

export const najizCasesSearchResponseSchema = z.object({
  items: z.array(najizCaseSummarySchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});
