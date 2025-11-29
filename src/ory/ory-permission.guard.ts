import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ORY_PERMISSION_KEY,
  OryPermissionMeta,
} from './ory-permission.decorator';

@Injectable()
export class OryPermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const meta = this.reflector.get<OryPermissionMeta>(
      ORY_PERMISSION_KEY,
      context.getHandler(),
    );
    if (!meta) return true;

    const req = context.switchToHttp().getRequest<any>();
    const user = req.user;
    if (!user) throw new ForbiddenException('Missing user identity');

    const subject =
      (user.id as string) ?? (user.sub as string) ?? user.traits?.email;

    // Keto client wrapper is not available in this dev setup. For now,
    // allow the request when an identity is present. Hook up Keto checks
    // in a later iteration.
    return true;
  }
}
