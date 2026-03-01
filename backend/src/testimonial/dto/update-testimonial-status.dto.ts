import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { TestimonialStatus } from '@prisma/client';

export class UpdateTestimonialStatusDto {
  @IsEnum(TestimonialStatus)
  status: TestimonialStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  adminNote?: string;
}

