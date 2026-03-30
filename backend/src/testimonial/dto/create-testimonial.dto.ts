import {
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateTestimonialDto {
  @IsString()
  @MinLength(10)
  @MaxLength(600)
  quote: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;
}
