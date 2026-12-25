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

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    StorageModule,
    AccessModule,
    FilesModule,
    CandidatesModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: RateLimitGuard }],
})
export class AppModule {}
