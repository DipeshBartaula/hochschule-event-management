import { Injectable, BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import jsQR from 'jsqr';
import * as QRCode from 'qrcode';
import { randomUUID } from 'crypto';

@Injectable()
export class QrcodeService {
  /**
   * Generate a new registration token and corresponding QR code image (data URL)
   */
  async generateRegistrationQRCode(baseUrl: string): Promise<{
    token: string;
    url: string;
    imageDataUrl: string;
  }> {
    const token = randomUUID();
    const url = `${baseUrl.replace(/\/$/, '')}/qrcode/register/${token}`;
    const imageDataUrl = await QRCode.toDataURL(url, {
      margin: 2,
      scale: 6,
      errorCorrectionLevel: 'M',
    });
    return { token, url, imageDataUrl };
  }

  /**
   * Scans QR code from image buffer
   * @param imageBuffer - Buffer containing the image data
   * @returns Decoded QR code data or null if not found
   */
  async scanQRCode(imageBuffer: Buffer): Promise<string | null> {
    try {
      // Convert image to raw RGBA data using sharp
      const { data, info } = await sharp(imageBuffer)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      // Decode QR code using jsQR
      const code = jsQR(
        new Uint8ClampedArray(data),
        info.width,
        info.height,
      );

      if (code) {
        return code.data;
      }

      return null;
    } catch (error) {
      throw new BadRequestException(
        `Failed to process image: ${error.message}`,
      );
    }
  }

  /**
   * Validates if the uploaded file is a valid image
   * @param mimetype - MIME type of the uploaded file
   * @returns boolean indicating if file is valid
   */
  validateImageFile(mimetype: string): boolean {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
    ];
    return allowedMimeTypes.includes(mimetype);
  }
}
