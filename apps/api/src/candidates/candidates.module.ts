import { Module } from "@nestjs/common";
import { CandidatesController } from "./candidates.controller";
import { CandidatesService } from "./candidates.service";
import { AccessModule } from "../access/access.module";
import { NotificationsModule } from "../notifications/notifications.module";

@Module({
  imports: [AccessModule, NotificationsModule],
  controllers: [CandidatesController],
  providers: [CandidatesService],
})
export class CandidatesModule {}
