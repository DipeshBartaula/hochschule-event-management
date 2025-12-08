import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User } from '@prisma/client';
import { User_role } from '@prisma/client';

export type SafeUser = Omit<User, 'password_hash'>;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private removePassword(user: User | null): SafeUser | null {
    if (!user) {
      return null;
    }

    const { password_hash: _passwordHash, ...safeUser } = user;
    void _passwordHash;
    return safeUser;
  }

  async findAll(): Promise<SafeUser[]> {
    const users = await this.prisma.user.findMany();
    return users.map((user) => this.removePassword(user)!);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(userId: number): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { user_id: userId } });
  }

  sanitize(user: User | null): SafeUser | null {
    return this.removePassword(user);
  }

  async createUser(email:string, password_hash:string, full_name:string , phone_number:string, role:User_role): Promise<User> {
    return this.prisma.user.create({
      data: {
        full_name,
        email,
        phone_number,
        password_hash,
        role,
      },
    });
  }
}
