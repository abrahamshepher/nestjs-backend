import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../db/database.module';
import { users, type User } from '../db/schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  async findAll(): Promise<User[]> {
    return this.db.select().from(users).orderBy(users.createdAt);
  }

  async findOne(id: string): Promise<User> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  async create(dto: CreateUserDto): Promise<User> {
    const [existing] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email));
    if (existing) {
      throw new ConflictException('A user with that email already exists');
    }

    const [user] = await this.db.insert(users).values(dto).returning();
    return user;
  }

  async remove(id: string): Promise<void> {
    const [deleted] = await this.db
      .delete(users)
      .where(eq(users.id, id))
      .returning();
    if (!deleted) {
      throw new NotFoundException(`User ${id} not found`);
    }
  }
}
