import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './jwt-payload';
import { verifyToken } from './token.util';

interface RequestWithUser {
  headers: Record<string, string | undefined>;
  user?: JwtPayload;
}

/** Requires a valid Bearer access token and attaches its payload to `req.user`. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const header = request.headers['authorization'];
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing bearer token');
    }
    const token = header.slice('Bearer '.length).trim();
    request.user = await verifyToken(
      this.jwt,
      token,
      this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      'access',
    );
    return true;
  }
}
