import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../db/database.module';
import { users, type PublicUser, type User } from '../db/schema';

@Injectable()
export class UsersService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  /** Columns safe to expose to clients — never includes the password hash. */
  private readonly publicColumns = {
    id: users.id,
    email: users.email,
    createdAt: users.createdAt,
    updatedAt: users.updatedAt,
  };

  async findAll(): Promise<PublicUser[]> {
    return this.db
      .select(this.publicColumns)
      .from(users)
      .orderBy(users.createdAt);
  }

  /** Returns the public user or `undefined` — does not throw. */
  async findById(id: string): Promise<PublicUser | undefined> {
    const [user] = await this.db
      .select(this.publicColumns)
      .from(users)
      .where(eq(users.id, id));
    return user;
  }

  async getById(id: string): Promise<PublicUser> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  /** Returns the full row (including the password hash) for authentication. */
  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user;
  }

  async create(input: {
    email: string;
    passwordHash: string;
  }): Promise<PublicUser> {
    const [user] = await this.db
      .insert(users)
      .values(input)
      .returning(this.publicColumns);
    return user;
  }

  async remove(id: string): Promise<void> {
    const [deleted] = await this.db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });
    if (!deleted) {
      throw new NotFoundException(`User ${id} not found`);
    }
  }
}
