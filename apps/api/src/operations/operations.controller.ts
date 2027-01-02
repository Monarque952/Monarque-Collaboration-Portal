import { Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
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

  @Get("notifications")
  listNotificationFailures(@Query("status") status?: string) {
    return this.operations.listNotificationFailures(status);
  }

  @Post("notifications/:id/retry")
  retryNotification(@Param("id") id: string) {
    return this.operations.retryNotification(id);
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
