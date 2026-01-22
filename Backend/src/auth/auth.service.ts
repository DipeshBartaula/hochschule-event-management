import { Injectable, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService, SafeUser } from '../users/users.service';
import { User } from '@prisma/client';
import { User_role } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { SigninDto } from './dto/signin.dto';
import { LoyaltyService } from '../loyalty/loyalty.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @Inject(forwardRef(() => LoyaltyService))
    private readonly loyaltyService: LoyaltyService,
  ) { }

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await compare(password, user.password_hash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.verified_status) {
      throw new UnauthorizedException('User not verified');
    }

    return user;
  }

  async login(user: User): Promise<{ accessToken: string; user: SafeUser }> {
    const payload = {
      sub: user.user_id,
      email: user.email,
      role: user.role,
    };

    const safeUser = this.usersService.sanitize(user);

    if (!safeUser) {
      throw new UnauthorizedException('User is no longer available');
    }

    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: safeUser,
    };
  }

  async profile(userId: number): Promise<SafeUser> {
    const user = await this.usersService.findById(userId);
    const safeUser = this.usersService.sanitize(user);

    if (!safeUser) {
      throw new UnauthorizedException('User not found');
    }

    return safeUser;
  }

  async validateUserExits(email: string): Promise<boolean> {
    const user = await this.usersService.findByEmail(email);
    if (!!user) {
      throw new UnauthorizedException('User already exist');
    }
    return !!user;
  }

  async signin(signinDto: SigninDto): Promise<SafeUser> {
    const { email, password, full_name, phone_number, role } = signinDto;
    const hashedPassword = await hash(password, 10);
    const newUser = await this.usersService.createUser(
      email,
      hashedPassword,
      full_name,
      phone_number,
      role,
    );
    const safeUser = this.usersService.sanitize(newUser);
    if (!safeUser) {
      throw new UnauthorizedException('Error creating user');
    }
    
    // Award welcome bonus for loyalty points (only for Participants)
    if (role === 'Participant') {
      try {
        await this.loyaltyService.awardWelcomeBonus(newUser.user_id);
      } catch (error) {
        console.error('Failed to award welcome bonus:', error);
        // Don't fail signup if loyalty fails
      }
    }
    
    return safeUser;
  }
}
