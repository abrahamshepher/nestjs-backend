import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PublicUser } from '../db/schema';
import { UsersService } from '../users/users.service';
import { LoginDto, RefreshDto, SignupDto } from './dto/auth.dto';
import { TokenPair, TokenService } from './token.service';

const BCRYPT_ROUNDS = 12;

export interface AuthSession extends TokenPair {
  user: PublicUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly tokens: TokenService,
  ) {}

  async signup(dto: SignupDto): Promise<AuthSession> {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('A user with that email already exists');
    }
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.users.create({ email: dto.email, passwordHash });
    return this.buildSession(user);
  }

  async login(dto: LoginDto): Promise<AuthSession> {
    const user = await this.users.findByEmail(dto.email);
    // Compare against a found hash, or a throwaway, so timing doesn't reveal
    // whether the email exists.
    const ok = await bcrypt.compare(
      dto.password,
      user?.passwordHash ??
        '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidin',
    );
    if (!user || !ok) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.buildSession(user);
  }

  async refresh(dto: RefreshDto): Promise<TokenPair> {
    const payload = await this.tokens.verifyRefresh(dto.refreshToken);
    const user = await this.users.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    return this.tokens.issueTokens(user);
  }

  me(userId: string): Promise<PublicUser> {
    return this.users.getById(userId);
  }

  private async buildSession(user: PublicUser): Promise<AuthSession> {
    const tokens = await this.tokens.issueTokens(user);
    return { user, ...tokens };
  }
}
