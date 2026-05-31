import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IntegrationsService } from '../integrations/integrations.service';
import { v2 as cloudinary } from 'cloudinary';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  private async uploadBufferToCloudinary(
    file: Express.Multer.File,
    resourceType: 'image' | 'video',
  ) {
    const integration = await this.integrationsService.findBySlug('cloudinary');
    if (!integration?.isActive) {
      throw new InternalServerErrorException(
        'Cloudinary integration is not active. Please configure it in Admin → Integrations.',
      );
    }

    const secrets = await this.integrationsService.getSecrets('cloudinary');
    if (
      !secrets.cloudinary_cloud_name ||
      !secrets.cloudinary_api_key ||
      !secrets.cloudinary_api_secret
    ) {
      throw new InternalServerErrorException(
        'Cloudinary credentials are missing. Please update them in Admin → Integrations.',
      );
    }

    cloudinary.config({
      cloud_name: secrets.cloudinary_cloud_name,
      api_key: secrets.cloudinary_api_key,
      api_secret: secrets.cloudinary_api_secret,
    });

    // Upload directly from buffer via base64 data URI — no disk write needed
    const base64 = file.buffer.toString('base64');
    const dataURI = `data:${file.mimetype};base64,${base64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      resource_type: resourceType,
      folder: 'eduwala',
    });

    return {
      url: result.secure_url,
      filename: result.public_id,
      mimetype: file.mimetype,
      size: result.bytes,
    };
  }

  @Post('image')
  @UseInterceptors(FileInterceptor('image'))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.uploadBufferToCloudinary(file, 'image');
  }

  @Post('video')
  @UseInterceptors(FileInterceptor('video'))
  async uploadVideo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.uploadBufferToCloudinary(file, 'video');
  }
}
