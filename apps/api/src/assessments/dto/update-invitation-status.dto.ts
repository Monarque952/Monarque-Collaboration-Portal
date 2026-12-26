import { IsIn } from "class-validator";

export class UpdateInvitationStatusDto {
  @IsIn(["PENDING", "STARTED", "SUBMITTED", "REVIEWED"])
  status!: string;
}
