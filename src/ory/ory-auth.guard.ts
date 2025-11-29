import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
@Injectable()
export class OryAuthGuard implements CanActivate {
  // Intentionally lightweight for local dev: the guard will honor the
  // `X-User` header injected by the local Oathkeeper mutator. A full
  // Kratos session validation can be added later when a client wrapper
  // is available.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<any>();
    // Development helper: allow requests forwarded by Oathkeeper with an
    // `X-User` header to bypass a full Kratos session check. This is useful
    // for local dev where Oathkeeper injects a header identifying the user.
    // DO NOT use in production.
    const devUserHeader = req.headers['x-user'] as string | undefined;
    if (devUserHeader && process.env.NODE_ENV !== 'production') {
      // If the header contains an identity id, expose it as `req.user.id`.
      req.user = { id: devUserHeader };
      return true;
    }

    // If no dev header is present, we reject the request. In a production
    // setup this branch should validate the Kratos session via the
    // Kratos frontend API.
    throw new UnauthorizedException('Missing or invalid Ory session');
  }
}
