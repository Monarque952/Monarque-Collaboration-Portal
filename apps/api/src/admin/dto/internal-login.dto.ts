import { IsString, MaxLength, MinLength } from "class-validator";

export class InternalLoginDto {
  @IsString()
  @MinLength(12)
  @MaxLength(500)
  secret!: string;
}
