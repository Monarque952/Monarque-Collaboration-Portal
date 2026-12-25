import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { CandidatesModule } from "./candidates/candidates.module";
import { HealthController } from "./health.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { StorageModule } from "./storage/storage.module";

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    StorageModule,
    CandidatesModule,
  ],
})
export class AppModule {}
