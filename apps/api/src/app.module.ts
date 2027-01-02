import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { CandidatesModule } from "./candidates/candidates.module";
import { HealthController } from "./health.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { StorageModule } from "./storage/storage.module";
import { AccessModule } from "./access/access.module";
import { FilesModule } from "./files/files.module";
import { RateLimitGuard } from "./common/rate-limit.guard";
import { APP_GUARD } from "@nestjs/core";
import { AdminModule } from "./admin/admin.module";
import { CommunicationsModule } from "./communications/communications.module";
import { OperationsModule } from "./operations/operations.module";
import { AssessmentsModule } from "./assessments/assessments.module";
import { DraftsModule } from "./drafts/drafts.module";
import { InformationRequestsModule } from "./information-requests/information-requests.module";
import { NotificationsModule } from "./notifications/notifications.module";

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    StorageModule,
    AccessModule,
    FilesModule,
    CandidatesModule,
    AdminModule,
    CommunicationsModule,
    OperationsModule,
    AssessmentsModule,
    DraftsModule,
    InformationRequestsModule,
    NotificationsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: RateLimitGuard }],
})
export class AppModule {}
