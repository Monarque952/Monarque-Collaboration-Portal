import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  ArrayMaxSize,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

export class InformationRequestItemDto {
  @IsString()
  @MaxLength(64)
  key!: string;

  @IsString()
  @MaxLength(160)
  label!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsIn(["TEXT", "LONG_TEXT", "FILE", "URL"])
  inputType!: "TEXT" | "LONG_TEXT" | "FILE" | "URL";

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  acceptedMimeTypes?: string[];

  @IsOptional()
  @IsInt()
  @Min(1)
  maxSizeBytes?: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  fileCategory?: string;
}

export class CreateInformationRequestDto {
  @IsString()
  @MaxLength(160)
  title!: string;

  @IsString()
  @MaxLength(4000)
  explanation!: string;

  @IsString()
  @MaxLength(4000)
  candidateMessage!: string;

  @IsOptional()
  @IsISO8601()
  dueAt?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InformationRequestItemDto)
  items!: InformationRequestItemDto[];
}
