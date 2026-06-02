import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { JwtPayload } from './jwt-payload';
import { verifyToken } from './token.util';

// jsonwebtoken accepts ms-style strings ("15m", "7d") at runtime, but its types
// model expiresIn as a strict template literal — cast the config value through.
type ExpiresIn = JwtSignOptions['expiresIn'];

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  /** Issues a short-lived access token and a long-lived refresh token. */
  async issueTokens(user: { id: string; email: string }): Promise<TokenPair> {
    const base = { sub: user.id, email: user.email };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync({ ...base, type: 'access' } satisfies JwtPayload, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: (this.config.get<string>('JWT_ACCESS_TTL') ??
          '15m') as ExpiresIn,
      }),
      this.jwt.signAsync({ ...base, type: 'refresh' } satisfies JwtPayload, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: (this.config.get<string>('JWT_REFRESH_TTL') ??
          '7d') as ExpiresIn,
      }),
    ]);
    return { accessToken, refreshToken };
  }

  verifyRefresh(token: string): Promise<JwtPayload> {
    return verifyToken(
      this.jwt,
      token,
      this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      'refresh',
    );
  }
}
