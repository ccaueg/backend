import { Module } from "@nestjs/common";
import { FileUploadService } from "./file-upload";

@Module({
  providers: [FileUploadService],
  exports: [FileUploadService]
})
export class StorageModule {}