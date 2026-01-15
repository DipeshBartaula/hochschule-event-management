import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { User_role } from '@prisma/client';
import { SafeUser } from '../users/users.service';
import { ROLES_KEY, PUBLIC_KEY } from './roles.decorator';
import { findRouteConfig } from './route.config';

@Injectable()
export class RouteRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { user?: SafeUser }>();
    
    // First check if the route handler has @Public() decorator
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (isPublic) {
      return true; // Allow access for routes marked with @Public()
    }

    const { path, method } = request;
    
    // Check for explicit @Roles() decorator first (takes precedence)
    const decoratorRoles = this.reflector.getAllAndOverride<User_role[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Find route config
    const routeConfig = findRouteConfig(path, method);

    // If route is marked as public in config, allow access
    if (routeConfig?.public === true) {
      return true;
    }

    // Determine required roles (decorator takes precedence over config)
    const requiredRoles = decoratorRoles ?? routeConfig?.roles;

    // If no roles specified and not public, require authentication
    if (!requiredRoles || requiredRoles.length === 0) {
      if (!request.user) {
        throw new UnauthorizedException('Authentication required');
      }
      return true; // Authenticated user with any role
    }

    // Check if user is authenticated
    if (!request.user) {
      throw new UnauthorizedException('Authentication required');
    }

    // Check if user has required role
    if (!requiredRoles.includes(request.user.role)) {
      throw new ForbiddenException('You do not have access to this resource');
    }

    return true;
  }
}

