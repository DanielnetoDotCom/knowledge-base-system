import { Router } from 'express';
import { ResourceController } from '../controllers/ResourceController';
import { AuthMiddleware } from '../middleware/auth';
import { UserRole } from '../interfaces';

export class ResourceRoutes {
  private router: Router;

  constructor(
    private resourceController: ResourceController,
    private authMiddleware: AuthMiddleware
  ) {
    this.router = Router();
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Public read routes (with optional auth)
    this.router.get('/', 
      this.authMiddleware.optionalAuth,
      this.resourceController.getAllResources
    );

    this.router.get('/search', 
      this.authMiddleware.optionalAuth,
      this.resourceController.searchResources
    );

    this.router.get('/stats', 
      this.authMiddleware.optionalAuth,
      this.resourceController.getResourceStats
    );

    this.router.get('/:id', 
      this.authMiddleware.optionalAuth,
      this.resourceController.getResourceById
    );

    this.router.get('/topic/:topicId', 
      this.authMiddleware.optionalAuth,
      this.resourceController.getResourcesByTopic
    );

    this.router.get('/topic/:topicId/recursive', 
      this.authMiddleware.optionalAuth,
      this.resourceController.getResourcesRecursive
    );

    this.router.get('/type/:type', 
      this.authMiddleware.optionalAuth,
      this.resourceController.getResourcesByType
    );

    this.router.get('/author/:authorId', 
      this.authMiddleware.optionalAuth,
      this.resourceController.getResourcesByAuthor
    );

    // Editor+ routes for content creation/modification
    this.router.post('/', 
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('create:resources'),
      this.resourceController.createResource
    );

    this.router.put('/:id', 
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('update:resources'),
      this.resourceController.updateResource
    );

    // Admin only routes for deletion
    this.router.delete('/:id', 
      this.authMiddleware.authenticate,
      this.authMiddleware.requireRole(UserRole.ADMIN),
      this.resourceController.deleteResource
    );
  }

  getRouter(): Router {
    return this.router;
  }
}
