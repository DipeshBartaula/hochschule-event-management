import { Module, forwardRef } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { RolesGuard } from './roles.guard';
import { RouteRolesGuard } from './route-roles.guard';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoyaltyModule } from '../loyalty/loyalty.module';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    forwardRef(() => LoyaltyModule),
    JwtModule.registerAsync({
      useFactory: () => {
        const expiresInConfig = process.env.JWT_EXPIRES_IN;
        const expiresIn =
          expiresInConfig && /^\d+$/.test(expiresInConfig)
            ? Number.parseInt(expiresInConfig, 10)
            : 3600;

        return {
          secret: process.env.JWT_SECRET ?? 'local-dev-secret',
          signOptions: {
            expiresIn,
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    RolesGuard,
    RouteRolesGuard,
    JwtAuthGuard,
  ],
  exports: [AuthService, RouteRolesGuard, JwtAuthGuard],
})
export class AuthModule {}
