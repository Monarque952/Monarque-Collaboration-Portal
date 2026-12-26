import { IsIn, IsOptional, IsString, MaxLength } from "class-validator";

export class UpdateCandidateDto {
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(80) city?: string;
  @IsOptional()
  @IsIn(["EMAIL", "TELEGRAM", "PHONE"])
  preferredCommunication?: string;
  @IsOptional() @IsString() @MaxLength(40) declaredLevel?: string;
  @IsOptional() @IsString() @MaxLength(80) availability?: string;
  @IsOptional() @IsString() @MaxLength(80) collaborationType?: string;
  @IsOptional() @IsString() @MaxLength(4000) summary?: string;
  @IsOptional() @IsString() @MaxLength(2000) aiUseDeclaration?: string;
  @IsOptional() @IsString() @MaxLength(160) organization?: string;
  @IsOptional() @IsString() @MaxLength(500) websiteOrLinkedIn?: string;
  @IsOptional() @IsString() @MaxLength(5000) projectLinks?: string;
}
