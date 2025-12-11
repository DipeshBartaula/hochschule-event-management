import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ Connected to MySQL database');
    } catch (error) {
      this.logger.error('❌ Failed to connect to MySQL database');
      this.logger.error(error.message);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
