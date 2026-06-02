export type TokenType = 'access' | 'refresh';

export interface JwtPayload {
  /** User id. */
  sub: string;
  email: string;
  type: TokenType;
}
