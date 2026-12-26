import { IsDateString, IsString, MaxLength } from "class-validator";
export class CreateInvitationDto {
  @IsString() @MaxLength(80) templateId!: string;
  @IsDateString() expiresAt!: string;
}
