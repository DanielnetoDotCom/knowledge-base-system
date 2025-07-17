import { v4 as uuidv4 } from 'uuid';
import { IUser, UserRole } from '../interfaces';
import { BaseEntity } from './abstract';

export class User extends BaseEntity implements IUser {
  public username: string;
  public email: string;
  public passwordHash: string;
  public role: UserRole;

  constructor(username: string, email: string, passwordHash: string, role: UserRole) {
    super(uuidv4());
    this.username = username;
    this.email = email;
    this.passwordHash = passwordHash;
    this.role = role;
  }

  updateProfile(updates: Partial<Pick<IUser, 'username' | 'email' | 'role'>>): void {
    if (updates.username) this.username = updates.username;
    if (updates.email) this.email = updates.email;
    if (updates.role) this.role = updates.role;
    this.updateTimestamp();
  }

  hasPermission(requiredRole: UserRole): boolean {
    const roleHierarchy = {
      [UserRole.VIEWER]: 1,
      [UserRole.EDITOR]: 2,
      [UserRole.ADMIN]: 3
    };
    
    return roleHierarchy[this.role] >= roleHierarchy[requiredRole];
  }
}
