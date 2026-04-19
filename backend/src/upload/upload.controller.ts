import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IntegrationsService } from '../integrations/integrations.service';
import { v2 as cloudinary } from 'cloudinary';
import { unlink } from 'fs/promises';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  private async uploadToCloudinary(file: Express.Multer.File, resourceType: 'image' | 'video') {
    try {
      const integration = await this.integrationsService.findBySlug('cloudinary');
      if (integration?.isActive) {
        const secrets = await this.integrationsService.getSecrets('cloudinary');
        if (
          secrets.cloudinary_cloud_name &&
          secrets.cloudinary_api_key &&
          secrets.cloudinary_api_secret
        ) {
          cloudinary.config({
            cloud_name: secrets.cloudinary_cloud_name,
            api_key: secrets.cloudinary_api_key,
            api_secret: secrets.cloudinary_api_secret,
          });

          const result = await cloudinary.uploader.upload(file.path, {
            resource_type: resourceType,
          });

          // Delete local temporary file
          await unlink(file.path).catch(console.error);

          return {
            url: result.secure_url,
            filename: result.public_id,
            mimetype: file.mimetype,
            size: result.bytes,
          };
        }
      }
    } catch (error: any) {
      console.warn('Cloudinary upload failed or disabled, falling back to local storage:', error.message);
    }
    return null;
  }

  @Post('image')
  @UseInterceptors(FileInterceptor('image'))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const cloudUpload = await this.uploadToCloudinary(file, 'image');
    if (cloudUpload) return cloudUpload;

    const url = `/uploads/${file.filename}`;
    return {
      url,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
    };
  }

  @Post('video')
  @UseInterceptors(FileInterceptor('video'))
  async uploadVideo(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const cloudUpload = await this.uploadToCloudinary(file, 'video');
    if (cloudUpload) return cloudUpload;

    const url = `/uploads/${file.filename}`;
    return {
      url,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
    };
  }
}

