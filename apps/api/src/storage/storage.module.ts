import { Module } from "@nestjs/common";
import { GoogleDriveStorage } from "./google-drive.storage";

@Module({
  providers: [GoogleDriveStorage],
  exports: [GoogleDriveStorage],
})
export class StorageModule {}
