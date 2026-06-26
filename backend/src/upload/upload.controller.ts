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
import { BunnyService } from '../bunny/bunny.service';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(
    private readonly integrationsService: IntegrationsService,
    private readonly bunnyService: BunnyService,
  ) {}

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

    // Stream the buffer directly — avoids base64 size inflation for large videos
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: resourceType, folder: 'eduwala' },
        (error, result) => {
          if (error || !result) return reject(error ?? new Error('Upload failed'));
          resolve(result);
        },
      );
      Readable.from(file.buffer).pipe(uploadStream);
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
    
    const filePath = await this.bunnyService.uploadFile(
      file.buffer,
      file.originalname,
      file.mimetype,
      'images',
    );

    return {
      url: `https://${this.bunnyService.getHostname()}${filePath}`,
      filename: filePath,
      mimetype: file.mimetype,
      size: file.size,
    };
  }

  @Post('video')
  @UseInterceptors(FileInterceptor('video'))
  async uploadVideo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.uploadBufferToCloudinary(file, 'video');
  }

  @Post('bunny-video')
  @UseInterceptors(FileInterceptor('video'))
  async uploadBunnyVideo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    if (!file.mimetype.startsWith('video/')) {
      throw new BadRequestException('Only video files are allowed');
    }

    const filePath = await this.bunnyService.uploadFile(
      file.buffer,
      file.originalname,
      file.mimetype,
    );

    return {
      url: filePath,
      previewUrl: this.bunnyService.generateSignedUrl(filePath),
      filename: filePath,
      mimetype: file.mimetype,
      size: file.size,
    };
  }
}
