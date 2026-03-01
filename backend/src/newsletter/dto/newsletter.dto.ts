import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class SubscribeNewsletterDto {
  @IsEmail()
  email: string;
}

export class SendNewsletterDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  subject: string;

  @IsString()
  @IsNotEmpty()
  content: string;
}

export class AddSubscriberDto {
  @IsEmail()
  email: string;
}

export class UpdateSubscriberStatusDto {
  @IsBoolean()
  isActive: boolean;
}
