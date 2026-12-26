import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { CandidateStatus } from "@prisma/client";

export class UpdateStatusDto {
  @IsEnum(CandidateStatus)
  status!: CandidateStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  reason?: string;
}
