import { Injectable, BadRequestException } from '@nestjs/common';
import { existsSync, mkdirSync } from 'fs';
import { writeFile, unlink, access } from 'fs/promises';
import { join } from 'path';
import * as crypto from 'crypto';

@Injectable()
export class ShopFileUploadService {
  private readonly uploadDir =
    process.env.SHOP_ITEM_DIR || join(process.cwd(), 'shop-items');
  private readonly allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  private readonly maxFileSize = 5 * 1024 * 1024; // 5MB

  constructor() {
    // Sync check on startup is fine (only runs once)
    if (!existsSync(this.uploadDir)) {
      mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveShopItemImage(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${this.allowedMimeTypes.join(', ')}`,
      );
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.maxFileSize / 1024 / 1024}MB`,
      );
    }

    const fileExtension = file.originalname.split('.').pop() || 'jpg';
    const uniqueFilename = `${crypto.randomUUID()}.${fileExtension}`;
    const filePath = join(this.uploadDir, uniqueFilename);

    await writeFile(filePath, file.buffer);

    return `shop-items/${uniqueFilename}`;
  }

  async deleteShopItemImage(filePath: string): Promise<void> {
    if (!filePath) return;

    const filename = filePath.replace('shop-items/', '');
    const fullPath = join(this.uploadDir, filename);

    try {
      await access(fullPath);
      await unlink(fullPath);
    } catch {
      // File doesn't exist, nothing to delete
    }
  }

  getFullPath(relativePath: string): string {
    if (!relativePath) return this.uploadDir;
    if (relativePath.startsWith('shop-items/')) {
      return join(this.uploadDir, relativePath.replace('shop-items/', ''));
    }
    return join(process.cwd(), relativePath);
  }
}
