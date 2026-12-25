import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";
export class CreateObservationDto {
  @IsString() @MaxLength(10000) notes!: string;
  @IsOptional() @IsInt() @Min(0) @Max(100) score?: number;
}
