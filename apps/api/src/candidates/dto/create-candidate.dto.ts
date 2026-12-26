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

  @IsOptional()
  @IsString()
  @MaxLength(160)
  displayName?: string;

  @IsOptional()
  @IsIn(["PERSON", "COLLECTIVE", "ORGANIZATION"])
  profileType?: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsBoolean()
  nonSalaryAcknowledged!: boolean;

  @IsOptional()
  @IsIn(["TARGETED", "SPONTANEOUS"])
  applicationType?: string;

  @IsOptional()
  @IsIn(["KOLWEZI", "LUBUMBASHI", "HYBRID", "REMOTE"])
  collaborationMode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  telegramHandle?: string;

  @IsOptional()
  @IsInt()
  @Min(16)
  @Max(120)
  ageDeclared?: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  currentRole?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string;

  @IsOptional()
  @IsIn(["EMAIL", "TELEGRAM", "PHONE"])
  preferredCommunication?: string;

  /** @deprecated Use targetNeedId or expertiseFamily. Kept for old clients. */
  @IsOptional()
  @IsString()
  @MaxLength(80)
  primaryDomain?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  secondaryDomains?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  secondaryNeedIds?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(80)
  targetNeedId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  expertiseFamily?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  expertiseDetails?: string;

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
  @MaxLength(1000)
  availabilityDetails?: string;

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
  @MaxLength(4000)
  presentation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  expectations?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  workLanguages?: string;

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
  @IsString()
  @MaxLength(160)
  proposalTitle?: string;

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
