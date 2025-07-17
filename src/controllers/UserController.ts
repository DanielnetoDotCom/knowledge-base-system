import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/UserService';
import { AuthenticatedRequest } from '../middleware/auth';
import { ICreateUserRequest, ILoginRequest, UserRole } from '../interfaces';

export class UserController {
  constructor(private userService: UserService) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userData: ICreateUserRequest = req.body;
      
      // Validate required fields
      if (!userData.username || !userData.email || !userData.password) {
        return res.status(400).json({ error: 'Username, email, and password are required' });
      }

      // Set default role if not provided
      if (!userData.role) {
        userData.role = UserRole.VIEWER;
      }

      const user = await this.userService.createUser(userData);
      res.status(201).json({ user });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const credentials: ILoginRequest = req.body;
      
      if (!credentials.username || !credentials.password) {
        return res.status(400).json({ error: 'Username and password are required' });
      }

      const result = await this.userService.login(credentials);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getProfile = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const user = this.userService.getUserById(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ user });
    } catch (error) {
      next(error);
    }
  };

  getAllUsers = (req: Request, res: Response, next: NextFunction) => {
    try {
      const users = this.userService.getAllUsers();
      res.json({ users });
    } catch (error) {
      next(error);
    }
  };

  getUserById = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      const user = this.userService.getUserById(id);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ user });
    } catch (error) {
      next(error);
    }
  };

  updateUser = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      const updates = req.body;

      const user = this.userService.updateUser(id, updates);
      res.json({ user });
    } catch (error) {
      next(error);
    }
  };

  deleteUser = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      const result = this.userService.deleteUser(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getUsersByRole = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { role } = req.params;
      
      if (!Object.values(UserRole).includes(role as UserRole)) {
        return res.status(400).json({ error: 'Invalid role' });
      }

      const users = this.userService.getUsersByRole(role as UserRole);
      res.json({ users });
    } catch (error) {
      next(error);
    }
  };
}
