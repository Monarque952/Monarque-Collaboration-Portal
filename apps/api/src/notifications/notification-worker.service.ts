import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { NotificationOutboxService } from "./notification-outbox.service";

@Injectable()
export class NotificationWorkerService
  implements OnModuleInit, OnModuleDestroy
{
  private timer?: NodeJS.Timeout;

  constructor(private readonly outbox: NotificationOutboxService) {}

  onModuleInit(): void {
    this.timer = setInterval(() => {
      void this.outbox.processDue(20);
    }, 5000);
    this.timer.unref?.();
    void this.outbox.processDue(20);
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
