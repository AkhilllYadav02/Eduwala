import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsUrl,
  IsObject,
} from 'class-validator';

export class CreateCourseDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  creditReward?: number;

  @IsString()
  category: string;

  @IsString()
  instructor: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  videoUrl?: string;

  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  level?: string;

  @IsOptional()
  @IsString({ each: true })
  highlights?: string[];

  @IsOptional()
  @IsString()
  mentorName?: string;

  @IsOptional()
  @IsString()
  mentorBio?: string;

  @IsOptional()
  @IsString()
  mentorImage?: string;

  @IsOptional()
  @IsObject()
  pageConfig?: Record<string, any>;
}
