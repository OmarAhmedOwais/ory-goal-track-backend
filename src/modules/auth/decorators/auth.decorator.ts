import { applyDecorators, CanActivate, UseGuards } from '@nestjs/common';
import { PermissionGuard } from 'src/common/guards/permission.guard';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { UserGuard } from '../guards/user.guard';

export function Auth(
  ...guards: (new (...args: unknown[]) => CanActivate)[]
): MethodDecorator & ClassDecorator {
  return applyDecorators(UseGuards(JwtAuthGuard, ...guards));
}

export const UserAuth = (): MethodDecorator & ClassDecorator =>
  Auth(UserGuard, PermissionGuard);
