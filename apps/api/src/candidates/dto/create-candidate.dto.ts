import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsInt,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  MinLength,
  Min,
  ValidateNested,
} from "class-validator";

class ConsentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  kind!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(40)
  version!: string;
}

export class CreateCandidateDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  firstName!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  lastName!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsBoolean()
  nonSalaryAcknowledged!: boolean;

  @IsOptional()
  @IsIn(["TARGETED", "SPONTANEOUS", "RECOMMENDATION"])
  applicationType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsInt()
  @Min(16)
  @Max(120)
  ageDeclared?: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string;

  @IsOptional()
  @IsIn(["EMAIL", "TELEGRAM", "PHONE"])
  preferredCommunication?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  primaryDomain!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  secondaryDomains?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(40)
  declaredLevel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  availability?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  collaborationType?: string;

  @IsString()
  @MinLength(40)
  @MaxLength(4000)
  summary!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  aiUseDeclaration?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  referralName?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  referralEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  profileData?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  @MaxLength(500, { each: true })
  portfolioUrls?: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConsentDto)
  consents!: ConsentDto[];
}
