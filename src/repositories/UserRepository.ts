import { BaseRepository } from '../models/abstract';
import { User } from '../models/User';
import { IUser, UserRole } from '../interfaces';
import * as bcrypt from 'bcryptjs';

export class UserRepository extends BaseRepository<User> {
  create(userData: Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>): User {
    const user = new User(
      userData.username,
      userData.email,
      userData.passwordHash,
      userData.role
    );
    this.items.set(user.id, user);
    return user;
  }

  update(id: string, updates: Partial<User>): User | null {
    const user = this.items.get(id);
    if (!user) return null;

    user.updateProfile(updates);
    this.items.set(id, user);
    return user;
  }

  delete(id: string): boolean {
    return this.items.delete(id);
  }

  findById(id: string): User | null {
    return this.items.get(id) || null;
  }

  findAll(): User[] {
    return Array.from(this.items.values());
  }

  findByUsername(username: string): User | null {
    for (const user of this.items.values()) {
      if (user.username === username) {
        return user;
      }
    }
    return null;
  }

  findByEmail(email: string): User | null {
    for (const user of this.items.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  findByRole(role: UserRole): User[] {
    return Array.from(this.items.values()).filter(user => user.role === role);
  }
}
