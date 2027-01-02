import { Module } from "@nestjs/common";
import { AccessModule } from "../access/access.module";
import { NotificationOutboxService } from "./notification-outbox.service";
import { NotificationTemplatesService } from "./notification-templates.service";
import { NotificationWorkerService } from "./notification-worker.service";

@Module({
  imports: [AccessModule],
  providers: [
    NotificationOutboxService,
    NotificationTemplatesService,
    NotificationWorkerService,
  ],
  exports: [NotificationOutboxService, NotificationTemplatesService],
})
export class NotificationsModule {}
