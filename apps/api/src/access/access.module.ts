import { Module } from "@nestjs/common";
import { AccessController } from "./access.controller";
import { CandidateAccessService } from "./candidate-access.service";
import { CandidateSessionGuard } from "./candidate-session.guard";
import { EmailSender } from "./email.sender";

@Module({
  controllers: [AccessController],
  providers: [CandidateAccessService, CandidateSessionGuard, EmailSender],
  exports: [CandidateAccessService, CandidateSessionGuard, EmailSender],
})
export class AccessModule {}
