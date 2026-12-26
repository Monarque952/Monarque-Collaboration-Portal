import { IsObject, IsOptional, IsString, MaxLength } from "class-validator";

export class SubmitAssessmentDto {
  @IsOptional()
  @IsString()
  @MaxLength(20000)
  content?: string;

  @IsOptional()
  @IsObject()
  aiDeclaration?: Record<string, unknown>;
}
