import { Module } from "@nestjs/common";
import { AdminModule } from "../admin/admin.module";
import { OperationsController } from "./operations.controller";
import { OperationsService } from "./operations.service";
import { NotificationsModule } from "../notifications/notifications.module";

@Module({
  imports: [AdminModule, NotificationsModule],
  controllers: [OperationsController],
  providers: [OperationsService],
  exports: [OperationsService],
})
export class OperationsModule {}
