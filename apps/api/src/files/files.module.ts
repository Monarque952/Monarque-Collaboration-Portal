import { Module } from "@nestjs/common";
import { AccessModule } from "../access/access.module";
import { StorageModule } from "../storage/storage.module";
import { CandidateFilesController } from "./candidate-files.controller";
import { CandidateFilesService } from "./candidate-files.service";

@Module({
  imports: [AccessModule, StorageModule],
  controllers: [CandidateFilesController],
  providers: [CandidateFilesService],
})
export class FilesModule {}
