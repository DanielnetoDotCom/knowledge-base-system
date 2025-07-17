import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

// Import repositories
import { UserRepository } from './repositories/UserRepository';
import { TopicRepository } from './repositories/TopicRepository';
import { ResourceRepository } from './repositories/ResourceRepository';

// Import services
import { UserService } from './services/UserService';
import { TopicService } from './services/TopicService';
import { ResourceService } from './services/ResourceService';

// Import controllers
import { UserController } from './controllers/UserController';
import { TopicController } from './controllers/TopicController';
import { ResourceController } from './controllers/ResourceController';

// Import middleware and auth
import { AuthMiddleware, errorHandler, notFoundHandler, requestLogger } from './middleware/auth';
import { RoleBasedAuthorizationStrategy } from './auth/strategies';

// Import routes
import { UserRoutes } from './routes/userRoutes';
import { TopicRoutes } from './routes/topicRoutes';
import { ResourceRoutes } from './routes/resourceRoutes';

// Import interfaces
import { UserRole, ResourceType } from './interfaces';

class Application {
  private app: express.Application;
  private port: number;

  // Repositories
  private userRepository!: UserRepository;
  private topicRepository!: TopicRepository;
  private resourceRepository!: ResourceRepository;

  // Services
  private userService!: UserService;
  private topicService!: TopicService;
  private resourceService!: ResourceService;

  // Controllers
  private userController!: UserController;
  private topicController!: TopicController;
  private resourceController!: ResourceController;

  // Middleware
  private authMiddleware!: AuthMiddleware;

  // Routes
  private userRoutes!: UserRoutes;
  private topicRoutes!: TopicRoutes;
  private resourceRoutes!: ResourceRoutes;

  constructor(port: number = 3000) {
    this.app = express();
    this.port = port;
    
    this.initializeRepositories();
    this.initializeServices();
    this.initializeControllers();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.setupErrorHandling();
    this.createSampleData();
  }

  private initializeRepositories(): void {
    this.userRepository = new UserRepository();
    this.topicRepository = new TopicRepository();
    this.resourceRepository = new ResourceRepository();
  }

  private initializeServices(): void {
    this.userService = new UserService(this.userRepository);
    this.topicService = new TopicService(this.topicRepository);
    this.resourceService = new ResourceService(this.resourceRepository, this.topicRepository);
  }

  private initializeControllers(): void {
    this.userController = new UserController(this.userService);
    this.topicController = new TopicController(this.topicService);
    this.resourceController = new ResourceController(this.resourceService);
  }

  private initializeMiddleware(): void {
    const authorizationStrategy = new RoleBasedAuthorizationStrategy();
    this.authMiddleware = new AuthMiddleware(this.userService, authorizationStrategy);

    // Basic middleware
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(morgan('combined'));
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(requestLogger);
  }

  private initializeRoutes(): void {
    this.userRoutes = new UserRoutes(this.userController, this.authMiddleware);
    this.topicRoutes = new TopicRoutes(this.topicController, this.authMiddleware);
    this.resourceRoutes = new ResourceRoutes(this.resourceController, this.authMiddleware);

    // API routes
    this.app.use('/api/users', this.userRoutes.getRouter());
    this.app.use('/api/topics', this.topicRoutes.getRouter());
    this.app.use('/api/resources', this.resourceRoutes.getRouter());

    // Health check route
    this.app.get('/health', (req, res) => {
      res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    });

    // API documentation route
    this.app.get('/api', (req, res) => {
      res.json({
        name: 'Knowledge Base System API',
        version: '1.0.0',
        description: 'A dynamic Knowledge Base system with TypeScript, Express, and design patterns',
        endpoints: {
          users: '/api/users',
          topics: '/api/topics',
          resources: '/api/resources',
          health: '/health'
        },
        features: [
          'User authentication and authorization',
          'Topic hierarchy with versioning',
          'Resource management',
          'Shortest path algorithms',
          'Search functionality',
          'CRUD operations with role-based access'
        ]
      });
    });
  }

  private setupErrorHandling(): void {
    this.app.use(notFoundHandler);
    this.app.use(errorHandler);
  }

  private async createSampleData(): Promise<void> {
    try {
      // Create admin user
      const adminUser = await this.userService.createUser({
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123',
        role: UserRole.ADMIN
      });

      // Create editor user
      const editorUser = await this.userService.createUser({
        username: 'editor',
        email: 'editor@example.com',
        password: 'editor123',
        role: UserRole.EDITOR
      });

      // Create viewer user
      const viewerUser = await this.userService.createUser({
        username: 'viewer',
        email: 'viewer@example.com',
        password: 'viewer123',
        role: UserRole.VIEWER
      });

      // Create sample topics
      const rootTopic1 = this.topicService.createTopic({
        title: 'Programming Languages',
        description: 'Overview of various programming languages',
        content: 'This topic covers different programming languages and their characteristics...'
      }, adminUser.id);

      const rootTopic2 = this.topicService.createTopic({
        title: 'Web Development',
        description: 'Modern web development practices',
        content: 'Learn about frontend and backend web development...'
      }, adminUser.id);

      const jsTopic = this.topicService.createTopic({
        title: 'JavaScript',
        description: 'JavaScript programming language',
        content: 'JavaScript is a high-level, interpreted programming language...',
        parentTopicId: rootTopic1.id
      }, editorUser.id);

      const tsTopic = this.topicService.createTopic({
        title: 'TypeScript',
        description: 'TypeScript superset of JavaScript',
        content: 'TypeScript is a strongly typed programming language...',
        parentTopicId: jsTopic.id
      }, editorUser.id);

      const frontendTopic = this.topicService.createTopic({
        title: 'Frontend Development',
        description: 'Client-side web development',
        content: 'Frontend development involves creating user interfaces...',
        parentTopicId: rootTopic2.id
      }, editorUser.id);

      // Create sample resources
      this.resourceService.createResource({
        title: 'JavaScript MDN Documentation',
        description: 'Comprehensive JavaScript documentation',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
        type: ResourceType.ARTICLE,
        topicId: jsTopic.id
      }, adminUser.id);

      this.resourceService.createResource({
        title: 'TypeScript Handbook',
        description: 'Official TypeScript documentation',
        url: 'https://www.typescriptlang.org/docs/',
        type: ResourceType.ARTICLE,
        topicId: tsTopic.id
      }, editorUser.id);

      this.resourceService.createResource({
        title: 'React Tutorial Video',
        description: 'Learn React from basics',
        url: 'https://example.com/react-tutorial',
        type: ResourceType.VIDEO,
        topicId: frontendTopic.id
      }, editorUser.id);

      console.log('✅ Sample data created successfully');
      console.log('🔑 Login credentials:');
      console.log('   Admin: admin / admin123');
      console.log('   Editor: editor / editor123');
      console.log('   Viewer: viewer / viewer123');
    } catch (error) {
      console.error('❌ Error creating sample data:', error);
    }
  }

  public listen(): void {
    this.app.listen(this.port, () => {
      console.log(`🚀 Knowledge Base System running on port ${this.port}`);
      console.log(`📖 API Documentation: http://localhost:${this.port}/api`);
      console.log(`🏥 Health Check: http://localhost:${this.port}/health`);
    });
  }

  public getApp(): express.Application {
    return this.app;
  }
}

export default Application;
