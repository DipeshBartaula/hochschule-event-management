import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { findRouteConfig } from './route.config';
import { PUBLIC_KEY } from './roles.decorator';

/**
 * Custom JWT Auth Guard that skips authentication for public routes
 * This allows public routes to work without requiring JWT tokens
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    
    // First check if the route handler has @Public() decorator
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (isPublic) {
      return true; // Skip authentication for routes marked with @Public()
    }

    const { path, method } = request;

    // Then check if route is public in route config
    const routeConfig = findRouteConfig(path, method);
    if (routeConfig?.public === true) {
      return true; // Skip authentication for public routes in config
    }

    // For non-public routes, use the parent JWT guard
    // This will authenticate the user and set req.user if token is valid
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    // If there's an error during authentication, throw it
    if (err) {
      throw err;
    }
    // If no user after authentication attempt, token was invalid/missing
    if (!user) {
      throw new UnauthorizedException('Invalid or missing authentication token');
    }
    return user;
  }
}

