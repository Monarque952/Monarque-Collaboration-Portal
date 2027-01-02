import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { AdminGuard } from "./admin.guard";
import { AdminService } from "./admin.service";
import { InternalAuthController } from "./internal-auth.controller";
import { InternalAuthService } from "./internal-auth.service";
import { StorageModule } from "../storage/storage.module";
import { NotificationsModule } from "../notifications/notifications.module";

@Module({
  imports: [StorageModule, NotificationsModule],
  controllers: [AdminController, InternalAuthController],
  providers: [AdminGuard, AdminService, InternalAuthService],
  exports: [AdminGuard, InternalAuthService],
})
export class AdminModule {}
