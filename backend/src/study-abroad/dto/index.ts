import {
  IsString,
  IsEmail,
  IsOptional,
  IsArray,
  IsNumber,
  IsDateString,
} from 'class-validator';

// Lead DTOs
export class CreateStudyAbroadLeadDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  phoneNumber: string;

  @IsOptional()
  @IsString()
  preferredDestination?: string;

  @IsOptional()
  @IsString()
  currentEducation?: string;

  @IsOptional()
  @IsString()
  targetExam?: string;

  @IsOptional()
  @IsString()
  budget?: string;

  @IsOptional()
  @IsString()
  interestedIn?: string;

  @IsOptional()
  @IsArray()
  preferredCountries?: string[];
}

export class UpdateStudyAbroadLeadDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  assignedTo?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsArray()
  preferredCountries?: string[];

  @IsOptional()
  @IsString()
  interestedIn?: string;

  @IsOptional()
  @IsDateString()
  lastFollowUp?: Date;
}

// Destination DTOs
export class CreateDestinationDto {
  @IsString()
  country: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsString()
  fees?: string;

  @IsOptional()
  @IsString()
  visaRequirements?: string;

  @IsOptional()
  @IsString()
  scholarships?: string;

  @IsOptional()
  @IsNumber()
  universities?: number;

  @IsOptional()
  @IsNumber()
  displayOrder?: number;
}

export class UpdateDestinationDto {
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsString()
  fees?: string;

  @IsOptional()
  @IsString()
  visaRequirements?: string;

  @IsOptional()
  @IsString()
  scholarships?: string;

  @IsOptional()
  @IsNumber()
  universities?: number;

  @IsOptional()
  @IsNumber()
  displayOrder?: number;

  @IsOptional()
  isActive?: boolean;
}

// Program DTOs
export class CreateProgramDto {
  @IsString()
  destinationId: string;

  @IsString()
  universityName: string;

  @IsString()
  programName: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsNumber()
  fees?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  requirements?: string;
}

export class UpdateProgramDto {
  @IsOptional()
  @IsString()
  universityName?: string;

  @IsOptional()
  @IsString()
  programName?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsNumber()
  fees?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  requirements?: string;

  @IsOptional()
  isActive?: boolean;
}

// Conversion DTOs
export class CreateConversionDto {
  @IsString()
  leadId: string;

  @IsOptional()
  @IsString()
  destinationId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
