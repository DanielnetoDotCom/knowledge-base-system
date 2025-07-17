import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { AuthMiddleware } from '../middleware/auth';
import { UserRole } from '../interfaces';

export class UserRoutes {
  private router: Router;

  constructor(
    private userController: UserController,
    private authMiddleware: AuthMiddleware
  ) {
    this.router = Router();
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Public routes
    this.router.post('/register', this.userController.register);
    this.router.post('/login', this.userController.login);

    // Protected routes
    this.router.get('/profile', 
      this.authMiddleware.authenticate, 
      this.userController.getProfile
    );

    // Admin only routes
    this.router.get('/', 
      this.authMiddleware.authenticate,
      this.authMiddleware.requireRole(UserRole.ADMIN),
      this.userController.getAllUsers
    );

    this.router.get('/:id', 
      this.authMiddleware.authenticate,
      this.authMiddleware.requireRole(UserRole.ADMIN),
      this.userController.getUserById
    );

    this.router.put('/:id', 
      this.authMiddleware.authenticate,
      this.authMiddleware.requireRole(UserRole.ADMIN),
      this.userController.updateUser
    );

    this.router.delete('/:id', 
      this.authMiddleware.authenticate,
      this.authMiddleware.requireRole(UserRole.ADMIN),
      this.userController.deleteUser
    );

    this.router.get('/role/:role', 
      this.authMiddleware.authenticate,
      this.authMiddleware.requireRole(UserRole.ADMIN),
      this.userController.getUsersByRole
    );
  }

  getRouter(): Router {
    return this.router;
  }
}
