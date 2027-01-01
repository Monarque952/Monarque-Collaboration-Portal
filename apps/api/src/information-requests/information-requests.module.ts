import { Module } from "@nestjs/common";
import { AccessModule } from "../access/access.module";
import { AdminModule } from "../admin/admin.module";
import { CandidateInformationRequestsController } from "./candidate-information-requests.controller";
import { AdminInformationRequestsController } from "./admin-information-requests.controller";
import { InformationRequestsService } from "./information-requests.service";

@Module({
  imports: [AccessModule, AdminModule],
  controllers: [
    AdminInformationRequestsController,
    CandidateInformationRequestsController,
  ],
  providers: [InformationRequestsService],
})
export class InformationRequestsModule {}
