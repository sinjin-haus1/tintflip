import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import * as fs from 'fs';
import * as path from 'path';

export interface UploadResult {
  secureUrl: string;
  publicId: string;
  resourceType: string;
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor(private configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get('cloudinary.cloudName'),
      api_key: this.configService.get('cloudinary.apiKey'),
      api_secret: this.configService.get('cloudinary.apiSecret'),
    });
  }

  async uploadImage(filePath: string, folder?: string): Promise<UploadResult> {
    const uploadFolder = folder || this.configService.get('cloudinary.folder') || 'tintflip';

    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload(
        filePath,
        {
          folder: uploadFolder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto:good' },
            { fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) {
            this.logger.error(`Cloudinary upload error: ${error.message}`);
            reject(error);
          } else if (result) {
            this.logger.log(`Uploaded image: ${result.secure_url}`);
            resolve({
              secureUrl: result.secure_url,
              publicId: result.public_id,
              resourceType: result.resource_type,
            });
          }
        },
      );
    });
  }

  async uploadVideo(filePath: string, folder?: string): Promise<UploadResult> {
    const uploadFolder = folder || this.configService.get('cloudinary.folder') || 'tintflip';

    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_chunked(
        filePath,
        {
          folder: uploadFolder,
          resource_type: 'video',
          transformation: [
            { quality: 'auto:good' },
            { fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) {
            this.logger.error(`Cloudinary video upload error: ${error.message}`);
            reject(error);
          } else if (result) {
            this.logger.log(`Uploaded video: ${result.secure_url}`);
            resolve({
              secureUrl: result.secure_url,
              publicId: result.public_id,
              resourceType: result.resource_type,
            });
          }
        },
      );
    });
  }

  async uploadFromUrl(url: string, folder?: string): Promise<UploadResult> {
    const uploadFolder = folder || this.configService.get('cloudinary.folder') || 'tintflip';

    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload(
        url,
        {
          folder: uploadFolder,
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) {
            this.logger.error(`Cloudinary URL upload error: ${error.message}`);
            reject(error);
          } else if (result) {
            this.logger.log(`Uploaded from URL: ${result.secure_url}`);
            resolve({
              secureUrl: result.secure_url,
              publicId: result.public_id,
              resourceType: result.resource_type,
            });
          }
        },
      );
    });
  }

  async delete(publicId: string, resourceType: string = 'image'): Promise<boolean> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.destroy(
        publicId,
        { resource_type: resourceType as any },
        (error, result) => {
          if (error) {
            this.logger.error(`Cloudinary delete error: ${error.message}`);
            reject(error);
          } else {
            this.logger.log(`Deleted: ${publicId}`);
            resolve(result.result === 'ok');
          }
        },
      );
    });
  }

  async getSecureUrl(publicId: string, resourceType: string = 'image'): string {
    return cloudinary.url(publicId, {
      secure: true,
      resource_type: resourceType as any,
    });
  }

  async generateThumbnail(videoPublicId: string, timestamp: string = '00:00:02'): Promise<string> {
    return cloudinary.url(videoPublicId, {
      resource_type: 'video',
      start_offset: timestamp,
      format: 'jpg',
      transformation: [
        { width: 400 },
        { crop: 'scale' },
        { quality: 'auto:good' },
      ],
    });
  }
}
