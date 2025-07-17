import { UserRepository } from '../repositories/UserRepository';
import { TopicRepository } from '../repositories/TopicRepository';
import { ResourceRepository } from '../repositories/ResourceRepository';
import { UserService } from '../services/UserService';
import { TopicService } from '../services/TopicService';
import { ResourceService } from '../services/ResourceService';
import { UserRole, ResourceType } from '../interfaces';

describe('UserService', () => {
  let userRepository: UserRepository;
  let userService: UserService;

  beforeEach(() => {
    userRepository = new UserRepository();
    userService = new UserService(userRepository);
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        role: UserRole.VIEWER
      };

      const user = await userService.createUser(userData);

      expect(user).toBeDefined();
      expect(user.username).toBe(userData.username);
      expect(user.email).toBe(userData.email);
      expect(user.role).toBe(userData.role);
      expect(user.id).toBeDefined();
    });

    it('should throw error if username already exists', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        role: UserRole.VIEWER
      };

      await userService.createUser(userData);

      await expect(userService.createUser({
        ...userData,
        email: 'different@example.com'
      })).rejects.toThrow('Username or email already exists');
    });

    it('should throw error if email already exists', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        role: UserRole.VIEWER
      };

      await userService.createUser(userData);

      await expect(userService.createUser({
        ...userData,
        username: 'differentuser'
      })).rejects.toThrow('Username or email already exists');
    });
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        role: UserRole.VIEWER
      };

      await userService.createUser(userData);

      const result = await userService.login({
        username: userData.username,
        password: userData.password
      });

      expect(result).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.user.username).toBe(userData.username);
    });

    it('should throw error with invalid credentials', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        role: UserRole.VIEWER
      };

      await userService.createUser(userData);

      await expect(userService.login({
        username: userData.username,
        password: 'wrongpassword'
      })).rejects.toThrow('Invalid credentials');
    });

    it('should throw error with non-existent user', async () => {
      await expect(userService.login({
        username: 'nonexistent',
        password: 'password123'
      })).rejects.toThrow('Invalid credentials');
    });
  });

  describe('verifyToken', () => {
    it('should verify valid token', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        role: UserRole.VIEWER
      };

      await userService.createUser(userData);
      const result = await userService.login({
        username: userData.username,
        password: userData.password
      });

      const payload = userService.verifyToken(result.token);
      expect(payload).toBeDefined();
      expect(payload!.username).toBe(userData.username);
    });

    it('should return null for invalid token', () => {
      const payload = userService.verifyToken('invalid.token.here');
      expect(payload).toBeNull();
    });
  });
});
