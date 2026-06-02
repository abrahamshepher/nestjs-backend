import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload, TokenType } from './jwt-payload';

/**
 * Verifies a JWT against the given secret and asserts it is the expected kind
 * (access vs refresh). Shared by the guard and the token service so both apply
 * identical checks.
 */
export async function verifyToken(
  jwt: JwtService,
  token: string,
  secret: string,
  expectedType: TokenType,
): Promise<JwtPayload> {
  let payload: JwtPayload;
  try {
    payload = await jwt.verifyAsync<JwtPayload>(token, { secret });
  } catch {
    throw new UnauthorizedException('Invalid or expired token');
  }
  if (payload.type !== expectedType) {
    throw new UnauthorizedException('Wrong token type');
  }
  return payload;
}
