import { UserRepository } from '../repositories/UserRepository';
import { LocalAuthenticationStrategy } from '../auth/strategies';
import { ICreateUserRequest, ILoginRequest, UserRole } from '../interfaces';

export class UserService {
  private authStrategy: LocalAuthenticationStrategy;

  constructor(private userRepository: UserRepository) {
    this.authStrategy = new LocalAuthenticationStrategy(userRepository);
  }

  async createUser(userData: ICreateUserRequest) {
    // Check if username or email already exists
    const existingUser = this.userRepository.findByUsername(userData.username) ||
                        this.userRepository.findByEmail(userData.email);
    
    if (existingUser) {
      throw new Error('Username or email already exists');
    }

    // Hash password
    const passwordHash = await this.userRepository.hashPassword(userData.password);

    // Create user
    const user = this.userRepository.create({
      username: userData.username,
      email: userData.email,
      passwordHash,
      role: userData.role
    });

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  async login(credentials: ILoginRequest) {
    const user = await this.authStrategy.getUser(credentials);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const token = this.authStrategy.generateToken({
      userId: user.id,
      username: user.username,
      role: user.role
    });

    return {
      user,
      token
    };
  }

  verifyToken(token: string) {
    return this.authStrategy.verifyToken(token);
  }

  getUserById(id: string) {
    const user = this.userRepository.findById(id);
    if (!user) return null;

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  getAllUsers() {
    return this.userRepository.findAll().map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));
  }

  updateUser(id: string, updates: Partial<{ username: string; email: string; role: UserRole }>) {
    const user = this.userRepository.update(id, updates);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  deleteUser(id: string) {
    const success = this.userRepository.delete(id);
    if (!success) {
      throw new Error('User not found');
    }
    return { success: true };
  }

  getUsersByRole(role: UserRole) {
    return this.userRepository.findByRole(role).map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));
  }
}
