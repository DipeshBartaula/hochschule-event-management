import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService, SafeUser } from '../users/users.service';
import { User_role } from '@prisma/client';

interface JwtPayload {
  sub: number;
  email: string;
  role: User_role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'local-dev-secret',
    });
  }

  async validate(payload: JwtPayload): Promise<SafeUser> {
    const user = await this.usersService.findById(payload.sub);
    const safeUser = this.usersService.sanitize(user);

    if (!safeUser) {
      throw new UnauthorizedException();
    }

    return safeUser;
  }
}
