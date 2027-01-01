import { IsOptional, IsString, MaxLength } from "class-validator";

export class RemindInformationRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;
}
