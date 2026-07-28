import { IsString, IsNumber, IsOptional, IsUrl } from 'class-validator';

export class InstitutionCreateCourseDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsNumber()
  price: number;

  @IsString()
  category: string;

  @IsString()
  instructor: string;

  @IsOptional()
  @IsString()
  shortDesc?: string;

  @IsOptional()
  @IsString()
  fullDesc?: string;

  @IsOptional()
  @IsNumber()
  studentsCount?: number;

  @IsOptional()
  @IsNumber()
  rating?: number;

  @IsOptional()
  @IsString()
  mode?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsString()
  duration?: string;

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
  videoUrl?: string;

  @IsOptional()
  pageConfig?: any;
}

import { PartialType } from '@nestjs/mapped-types';

export class InstitutionUpdateCourseDto extends PartialType(
  InstitutionCreateCourseDto,
) {}
