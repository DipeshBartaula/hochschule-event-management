import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { findRouteConfig } from './route.config';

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
    const { path, method } = request;

    // Check if route is public
    const routeConfig = findRouteConfig(path, method);
    if (routeConfig?.public === true) {
      return true; // Skip authentication for public routes
    }

    // For non-public routes, use the parent JWT guard
    // This will throw UnauthorizedException if token is missing or invalid
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    // If there's an error or no user, throw UnauthorizedException
    if (err || !user) {
      throw err || new UnauthorizedException('Invalid or missing authentication token');
    }
    return user;
  }
}

