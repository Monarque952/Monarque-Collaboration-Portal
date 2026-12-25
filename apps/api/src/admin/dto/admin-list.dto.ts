import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { CandidateStatus } from "@prisma/client";

export class AdminListDto {
  @IsOptional()
  @IsEnum(CandidateStatus)
  status?: CandidateStatus;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  primaryDomain?: string;
}
