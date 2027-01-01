import { IsString, MaxLength, MinLength } from "class-validator";

export class CloseInformationRequestDto {
  @IsString()
  @MinLength(3)
  @MaxLength(1000)
  reason!: string;
}
