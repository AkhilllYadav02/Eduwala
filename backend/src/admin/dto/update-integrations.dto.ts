import { IsString, IsOptional } from 'class-validator';

export class UpdateIntegrationsDto {
  @IsString()
  @IsOptional()
  razorpay_id?: string;

  @IsString()
  @IsOptional()
  razorpay_secret?: string;

  @IsString()
  @IsOptional()
  email_host?: string;

  @IsString()
  @IsOptional()
  email_port?: string;

  @IsString()
  @IsOptional()
  email_user?: string;

  @IsString()
  @IsOptional()
  email_pass?: string;

  @IsString()
  @IsOptional()
  openrouter_api_key?: string;
}
