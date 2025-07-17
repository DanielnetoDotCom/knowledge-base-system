import { Router } from 'express';
import { TopicController } from '../controllers/TopicController';
import { AuthMiddleware } from '../middleware/auth';
import { UserRole } from '../interfaces';

export class TopicRoutes {
  private router: Router;

  constructor(
    private topicController: TopicController,
    private authMiddleware: AuthMiddleware
  ) {
    this.router = Router();
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Public read routes (with optional auth)
    this.router.get('/', 
      this.authMiddleware.optionalAuth,
      this.topicController.getAllTopics
    );

    this.router.get('/root', 
      this.authMiddleware.optionalAuth,
      this.topicController.getRootTopics
    );

    this.router.get('/tree', 
      this.authMiddleware.optionalAuth,
      this.topicController.getTopicTree
    );

    this.router.get('/search', 
      this.authMiddleware.optionalAuth,
      this.topicController.searchTopics
    );

    this.router.get('/stats', 
      this.authMiddleware.optionalAuth,
      this.topicController.getTopicStats
    );

    this.router.get('/path', 
      this.authMiddleware.optionalAuth,
      this.topicController.findShortestPath
    );

    this.router.get('/:id', 
      this.authMiddleware.optionalAuth,
      this.topicController.getTopicById
    );

    this.router.get('/:id/subtree', 
      this.authMiddleware.optionalAuth,
      this.topicController.getTopicSubtree
    );

    this.router.get('/:id/path-to-root', 
      this.authMiddleware.optionalAuth,
      this.topicController.getPathToRoot
    );

    this.router.get('/:id/versions', 
      this.authMiddleware.optionalAuth,
      this.topicController.getTopicVersions
    );

    this.router.get('/:id/versions/:version', 
      this.authMiddleware.optionalAuth,
      this.topicController.getTopicVersion
    );

    this.router.get('/parent/:parentId', 
      this.authMiddleware.optionalAuth,
      this.topicController.getTopicsByParent
    );

    // Editor+ routes for content creation/modification
    this.router.post('/', 
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('create:topics'),
      this.topicController.createTopic
    );

    this.router.put('/:id', 
      this.authMiddleware.authenticate,
      this.authMiddleware.authorize('update:topics'),
      this.topicController.updateTopic
    );

    // Admin only routes for deletion
    this.router.delete('/:id', 
      this.authMiddleware.authenticate,
      this.authMiddleware.requireRole(UserRole.ADMIN),
      this.topicController.deleteTopic
    );
  }

  getRouter(): Router {
    return this.router;
  }
}
