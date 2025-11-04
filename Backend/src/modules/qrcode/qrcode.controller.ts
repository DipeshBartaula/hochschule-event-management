import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  HttpStatus,
  HttpCode,
  Get,
  Req,
  Param,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { QrcodeService } from './qrcode.service';
import type { Express, Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import type { Response } from 'express';

@Controller('qrcode')
export class QrcodeController {
  constructor(
    private readonly qrcodeService: QrcodeService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Generate a QR code that encodes a registration URL the phone can open
   * POST /qrcode/generate
   */
  @Post('generate')
  async generate(@Req() req: Request) {
    const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol;
    const host = req.get('host');
    const baseUrl = `${proto}://${host}`;

    const { token, url, imageDataUrl } =
      await this.qrcodeService.generateRegistrationQRCode(baseUrl);

    // Create or upsert registration record
    await this.prisma.registration.upsert({
      where: { token },
      update: {},
      create: { token },
    });

    return {
      success: true,
      token,
      url,
      imageDataUrl,
      message: 'QR code generated',
    };
  }

  /**
   * Check registration status
   * GET /qrcode/status/:token
   */
  @Get('status/:token')
  async status(@Param('token') token: string) {
    const registration = await this.prisma.registration.findUnique({
      where: { token },
      select: { token: true, registered: true, scannedAt: true, createdAt: true },
    });

    if (!registration) {
      return { success: false, message: 'Not found' };
    }

    return { success: true, registration };
  }

  /**
   * GET scan endpoint that updates DB and returns JSON (for programmatic checks)
   * GET /qrcode/scan/:token
   */
  @Get('scan/:token')
  async scanGet(@Param('token') token: string) {
    const registration = await this.prisma.registration.findUnique({ where: { token } });
    if (!registration) {
      return { success: false, message: 'Invalid or expired token' };
    }

    if (!registration.registered) {
      await this.prisma.registration.update({
        where: { token },
        data: { registered: true, scannedAt: new Date() },
      });
    }

    const updated = await this.prisma.registration.findUnique({
      where: { token },
      select: { token: true, registered: true, scannedAt: true },
    });

    return { success: true, registration: updated };
  }

  /**
   * Endpoint that the phone opens when scanning the QR; marks as registered
   * GET /qrcode/register/:token
   */
  @Get('register/:token')
  async register(@Param('token') token: string, @Res() res: Response) {
    const registration = await this.prisma.registration.findUnique({
      where: { token },
    });

    if (!registration) {
      return res.status(404).send('<h2>Invalid or expired QR code.</h2>');
    }

    if (!registration.registered) {
      await this.prisma.registration.update({
        where: { token },
        data: { registered: true, scannedAt: new Date() },
      });
    }

    // Simple confirmation page for phone
    return res
      .status(200)
      .send(
        '<div style="font-family: system-ui; padding: 24px; text-align:center">' +
          '<h2>✅ Registration confirmed</h2>' +
          '<p>You can close this tab now.</p>' +
        '</div>'
      );
  }

  /**
   * Scan QR code from uploaded image
   * POST /qrcode/scan
   * 
   * Accepts a multipart/form-data request with an 'image' file field
   * 
   * @param file - Uploaded image file
   * @returns Object containing the decoded QR code data or error message
   */
  @Post('scan')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('image'))
  async scanQRCode(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No image file provided');
    }

    // Validate file type
    if (!this.qrcodeService.validateImageFile(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: JPEG, PNG, GIF, WebP`,
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new BadRequestException(
        'File size too large. Maximum size is 5MB',
      );
    }

    try {
      const qrData = await this.qrcodeService.scanQRCode(file.buffer);

      if (!qrData) {
        return {
          success: false,
          message: 'No QR code found in the image',
        };
      }

      return {
        success: true,
        data: qrData,
        message: 'QR code scanned successfully',
      };
    } catch (error) {
      throw new BadRequestException(
        `Failed to scan QR code: ${error.message}`,
      );
    }
  }
}
