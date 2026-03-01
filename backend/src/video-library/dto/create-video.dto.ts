import { IsString, IsInt, IsOptional, IsUrl } from 'class-validator';

export class CreateVideoDto {
  @IsString()
  title: string;

  @IsUrl()
  url: string;

  @IsString()
  moduleId: string;

  @IsOptional()
  @IsInt()
  size?: number;

  @IsOptional()
  @IsInt()
  duration?: number;
}
