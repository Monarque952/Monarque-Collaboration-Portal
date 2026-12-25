import { IsEmail, MaxLength } from "class-validator";

export class RequestAccessCodeDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;
}
