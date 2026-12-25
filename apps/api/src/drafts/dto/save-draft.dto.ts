import { IsBoolean, IsObject } from "class-validator";

export class SaveDraftDto {
  @IsObject()
  data!: Record<string, unknown>;

  @IsBoolean()
  remember!: boolean;
}
