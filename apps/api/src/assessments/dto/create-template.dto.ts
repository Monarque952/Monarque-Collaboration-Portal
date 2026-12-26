import { Type } from "class-transformer";
import {
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator";

class ExerciseDto {
  @IsString() @MinLength(1) @MaxLength(200) title!: string;
  @IsString() @MinLength(1) @MaxLength(10000) instructions!: string;
  @IsIn(["NO_AI", "AI_DECLARED", "PROFESSIONAL"]) mode!: string;
}

export class CreateTemplateDto {
  @IsString() @MinLength(1) @MaxLength(200) name!: string;
  @IsString() @MinLength(1) @MaxLength(120) domain!: string;
  @IsOptional() @IsString() @MaxLength(80) level?: string;
  @IsString() @MinLength(1) @MaxLength(10000) instructions!: string;
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExerciseDto)
  exercises!: ExerciseDto[];
}
