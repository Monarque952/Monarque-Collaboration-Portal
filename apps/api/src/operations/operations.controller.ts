import { Controller, Get, Post, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../admin/admin.guard";
import { OperationsService } from "./operations.service";

@Controller("admin/operations")
@UseGuards(AdminGuard)
export class OperationsController {
  constructor(private readonly operations: OperationsService) {}

  @Get("failed-uploads")
  listFailedUploads() {
    return this.operations.listFailedUploads();
  }

  @Get("failed-communications")
  listFailedCommunications() {
    return this.operations.listFailedCommunications();
  }

  @Post("access-records/cleanup")
  cleanExpiredAccessRecords() {
    return this.operations.cleanExpiredAccessRecords();
  }

  @Get("retention-candidates")
  listRetentionCandidates() {
    return this.operations.listRetentionCandidates();
  }
}
