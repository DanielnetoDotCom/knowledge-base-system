import jwt from 'jsonwebtoken';
import { AuthenticationStrategy, AuthorizationStrategy } from '../models/abstract';
import { UserRepository } from '../repositories/UserRepository';
import { ILoginRequest, IAuthPayload, UserRole } from '../interfaces';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';

export class LocalAuthenticationStrategy extends AuthenticationStrategy {
  constructor(private userRepository: UserRepository) {
    super();
  }

  async authenticate(credentials: ILoginRequest): Promise<boolean> {
    const user = this.userRepository.findByUsername(credentials.username);
    if (!user) return false;

    return this.userRepository.validatePassword(user, credentials.password);
  }

  async getUser(credentials: ILoginRequest) {
    const user = this.userRepository.findByUsername(credentials.username);
    if (!user) return null;

    const isValid = await this.userRepository.validatePassword(user, credentials.password);
    if (!isValid) return null;

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
  }

  generateToken(payload: IAuthPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
  }

  verifyToken(token: string): IAuthPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as IAuthPayload;
    } catch {
      return null;
    }
  }
}

export class RoleBasedAuthorizationStrategy extends AuthorizationStrategy {
  private permissions: Map<UserRole, Set<string>> = new Map([
    [UserRole.VIEWER, new Set(['read:topics', 'read:resources'])],
    [UserRole.EDITOR, new Set([
      'read:topics', 'read:resources', 
      'create:topics', 'create:resources',
      'update:topics', 'update:resources',
      'delete:own:topics', 'delete:own:resources'
    ])],
    [UserRole.ADMIN, new Set([
      'read:topics', 'read:resources', 'read:users',
      'create:topics', 'create:resources', 'create:users',
      'update:topics', 'update:resources', 'update:users',
      'delete:topics', 'delete:resources', 'delete:users'
    ])]
  ]);

  authorize(userRole: UserRole, action: string, resource?: string): boolean {
    const rolePermissions = this.permissions.get(userRole);
    if (!rolePermissions) return false;

    // Check direct permission
    if (rolePermissions.has(action)) return true;

    // Check resource-specific permission
    if (resource && rolePermissions.has(`${action}:${resource}`)) return true;

    return false;
  }

  hasPermission(userRole: UserRole, permission: string): boolean {
    const rolePermissions = this.permissions.get(userRole);
    return rolePermissions ? rolePermissions.has(permission) : false;
  }

  addPermission(role: UserRole, permission: string): void {
    if (!this.permissions.has(role)) {
      this.permissions.set(role, new Set());
    }
    this.permissions.get(role)!.add(permission);
  }

  removePermission(role: UserRole, permission: string): void {
    const rolePermissions = this.permissions.get(role);
    if (rolePermissions) {
      rolePermissions.delete(permission);
    }
  }
}
