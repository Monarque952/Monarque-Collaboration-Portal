import { IsObject, IsOptional } from "class-validator";

export class InformationResponseDto {
  @IsObject()
  answers!: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  fileIds?: Record<string, string[]>;
}
