import { SetMetadata } from '@nestjs/common';
import { User_role } from '@prisma/client';

export const ROLES_KEY = 'roles';
export const PUBLIC_KEY = 'public';

export const Roles = (...roles: User_role[]) => SetMetadata(ROLES_KEY, roles);
export const Public = () => SetMetadata(PUBLIC_KEY, true);
