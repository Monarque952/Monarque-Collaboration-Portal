import { Module } from "@nestjs/common";
import { CandidatesModule } from "./candidates/candidates.module";
import { HealthController } from "./health.controller";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
  controllers: [HealthController],
  imports: [PrismaModule, CandidatesModule],
})
export class AppModule {}
