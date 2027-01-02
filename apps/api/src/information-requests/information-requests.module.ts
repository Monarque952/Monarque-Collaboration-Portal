import { Module } from "@nestjs/common";
import { AccessModule } from "../access/access.module";
import { AdminModule } from "../admin/admin.module";
import { CandidateInformationRequestsController } from "./candidate-information-requests.controller";
import { AdminInformationRequestsController } from "./admin-information-requests.controller";
import { InformationRequestsService } from "./information-requests.service";
import { NotificationsModule } from "../notifications/notifications.module";

@Module({
  imports: [AccessModule, AdminModule, NotificationsModule],
  controllers: [
    AdminInformationRequestsController,
    CandidateInformationRequestsController,
  ],
  providers: [InformationRequestsService],
})
export class InformationRequestsModule {}
