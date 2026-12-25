import { Module } from "@nestjs/common";
import { AssessmentsController } from "./assessments.controller";
import { AssessmentsService } from "./assessments.service";
import { AccessModule } from "../access/access.module";
import { AdminModule } from "../admin/admin.module";
import { AdminAssessmentsController } from "./admin-assessments.controller";

@Module({
  imports: [AccessModule, AdminModule],
  controllers: [AssessmentsController, AdminAssessmentsController],
  providers: [AssessmentsService],
})
export class AssessmentsModule {}
