import { Injectable, BadRequestException } from '@nestjs/common';
import { existsSync, mkdirSync, writeFileSync, unlinkSync } from 'fs';
import { join } from 'path';
import * as crypto from 'crypto';

@Injectable()
export class FileUploadService {
  private readonly uploadDir =
    process.env.EVENT_BANNER_DIR || join(process.cwd(), 'event-banner');
  private readonly allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  private readonly maxFileSize = 5 * 1024 * 1024; // 5MB

  constructor() {
    // Ensure upload directory exists
    if (!existsSync(this.uploadDir)) {
      mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveEventBanner(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('Event banner file is required');
    }

    // Validate file type
    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${this.allowedMimeTypes.join(', ')}`,
      );
    }

    // Validate file size
    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.maxFileSize / 1024 / 1024}MB`,
      );
    }

    // Generate unique filename
    const fileExtension = file.originalname.split('.').pop() || 'jpg';
    const uniqueFilename = `${crypto.randomUUID()}.${fileExtension}`;
    const filePath = join(this.uploadDir, uniqueFilename);

    // Save file
    writeFileSync(filePath, file.buffer);

    // Return relative path for database storage
    return `event-banner/${uniqueFilename}`;
  }

  async deleteEventBanner(filePath: string): Promise<void> {
    if (!filePath) return;

    // Extract filename from path
    const filename = filePath.replace('event-banner/', '');
    const fullPath = join(this.uploadDir, filename);

    if (existsSync(fullPath)) {
      unlinkSync(fullPath);
    }
  }

  getFullPath(relativePath: string): string {
    if (!relativePath) return this.uploadDir;
    if (relativePath.startsWith('event-banner/')) {
      return join(this.uploadDir, relativePath.replace('event-banner/', ''));
    }
    // Fallback for any other relative paths
    return join(process.cwd(), relativePath);
  }
}

