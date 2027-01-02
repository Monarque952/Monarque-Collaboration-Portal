import { Module } from "@nestjs/common";
import { AccessModule } from "../access/access.module";
import { AdminModule } from "../admin/admin.module";
import { CommunicationsController } from "./communications.controller";
import { CommunicationsService } from "./communications.service";
import { NotificationsModule } from "../notifications/notifications.module";

@Module({
  imports: [AccessModule, AdminModule, NotificationsModule],
  controllers: [CommunicationsController],
  providers: [CommunicationsService],
})
export class CommunicationsModule {}
