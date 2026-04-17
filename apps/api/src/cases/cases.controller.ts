import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  NotFoundException,
  Param,
  Query,
} from "@nestjs/common";
import { CaseStatus } from "@najez/types";
import { CasesService } from "./cases.service";
import {
  NajizAuthError,
  NajizError,
  NajizNotFoundError,
} from "../najiz/najiz.errors";

@Controller("cases")
export class CasesController {
  constructor(private readonly cases: CasesService) {}

  @Get()
  async list(
    @Query("nationalId") nationalId?: string,
    @Query("caseNumber") caseNumber?: string,
    @Query("status") status?: CaseStatus,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
  ) {
    return this.handle(() =>
      this.cases.search({
        nationalId,
        caseNumber,
        status,
        page: page ? Number(page) : undefined,
        pageSize: pageSize ? Number(pageSize) : undefined,
      }),
    );
  }

  @Get(":id")
  async byId(@Param("id") id: string) {
    return this.handle(() => this.cases.getCaseById(id));
  }

  private async handle<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof NajizNotFoundError) {
        throw new NotFoundException(err.message);
      }
      if (err instanceof NajizAuthError) {
        throw new HttpException(
          "Najiz authentication failed",
          HttpStatus.BAD_GATEWAY,
        );
      }
      if (err instanceof NajizError) {
        throw new HttpException(err.message, HttpStatus.BAD_GATEWAY);
      }
      throw err;
    }
  }
}
