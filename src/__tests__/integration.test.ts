import request from 'supertest';
import Application from '../app';
import { UserRole, ResourceType } from '../interfaces';

describe('Knowledge Base System Integration Tests', () => {
  let app: Application;
  let server: any;
  let adminToken: string;
  let editorToken: string;
  let viewerToken: string;

  beforeAll(async () => {
    app = new Application(0); // Use port 0 for testing
    server = app.getApp();

    // Login as admin to get token
    const adminLogin = await request(server)
      .post('/api/users/login')
      .send({
        username: 'admin',
        password: 'admin123'
      });
    adminToken = adminLogin.body.token;

    // Login as editor to get token
    const editorLogin = await request(server)
      .post('/api/users/login')
      .send({
        username: 'editor',
        password: 'editor123'
      });
    editorToken = editorLogin.body.token;

    // Login as viewer to get token
    const viewerLogin = await request(server)
      .post('/api/users/login')
      .send({
        username: 'viewer',
        password: 'viewer123'
      });
    viewerToken = viewerLogin.body.token;
  });

  describe('Authentication and Authorization', () => {
    it('should allow user registration', async () => {
      const response = await request(server)
        .post('/api/users/register')
        .send({
          username: 'newuser',
          email: 'newuser@example.com',
          password: 'password123',
          role: UserRole.VIEWER
        });

      expect(response.status).toBe(201);
      expect(response.body.user).toBeDefined();
      expect(response.body.user.username).toBe('newuser');
    });

    it('should allow user login', async () => {
      const response = await request(server)
        .post('/api/users/login')
        .send({
          username: 'admin',
          password: 'admin123'
        });

      expect(response.status).toBe(200);
      expect(response.body.token).toBeDefined();
      expect(response.body.user).toBeDefined();
    });

    it('should reject invalid login credentials', async () => {
      const response = await request(server)
        .post('/api/users/login')
        .send({
          username: 'admin',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(400); // Bad request due to error handling
    });

    it('should protect admin routes from non-admin users', async () => {
      const response = await request(server)
        .get('/api/users')
        .set('Authorization', `Bearer ${editorToken}`);

      expect(response.status).toBe(403);
    });

    it('should allow admin access to admin routes', async () => {
      const response = await request(server)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.users).toBeDefined();
    });
  });

  describe('Topic Management', () => {
    let topicId: string;

    it('should allow editors to create topics', async () => {
      const response = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Test Topic',
          description: 'Test Description',
          content: 'Test Content'
        });

      expect(response.status).toBe(201);
      expect(response.body.topic).toBeDefined();
      expect(response.body.topic.title).toBe('Test Topic');
      topicId = response.body.topic.id;
    });

    it('should prevent viewers from creating topics', async () => {
      const response = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          title: 'Test Topic',
          description: 'Test Description',
          content: 'Test Content'
        });

      expect(response.status).toBe(403);
    });

    it('should allow anyone to read topics', async () => {
      const response = await request(server)
        .get('/api/topics');

      expect(response.status).toBe(200);
      expect(response.body.topics).toBeDefined();
      expect(Array.isArray(response.body.topics)).toBe(true);
    });

    it('should allow editors to update topics', async () => {
      const response = await request(server)
        .put(`/api/topics/${topicId}`)
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Updated Test Topic',
          versionNotes: 'Updated title'
        });

      expect(response.status).toBe(200);
      expect(response.body.topic.title).toBe('Updated Test Topic');
      expect(response.body.topic.version).toBe(2);
    });

    it('should retrieve topic versions', async () => {
      const response = await request(server)
        .get(`/api/topics/${topicId}/versions`);

      expect(response.status).toBe(200);
      expect(response.body.versions).toBeDefined();
      expect(Array.isArray(response.body.versions)).toBe(true);
    });
  });

  describe('Topic Hierarchy and Navigation', () => {
    let rootTopicId: string;
    let childTopicId: string;
    let grandchildTopicId: string;

    beforeAll(async () => {
      // Create root topic
      const rootResponse = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Root Topic',
          description: 'Root Description',
          content: 'Root Content'
        });
      rootTopicId = rootResponse.body.topic.id;

      // Create child topic
      const childResponse = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Child Topic',
          description: 'Child Description',
          content: 'Child Content',
          parentTopicId: rootTopicId
        });
      childTopicId = childResponse.body.topic.id;

      // Create grandchild topic
      const grandchildResponse = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Grandchild Topic',
          description: 'Grandchild Description',
          content: 'Grandchild Content',
          parentTopicId: childTopicId
        });
      grandchildTopicId = grandchildResponse.body.topic.id;
    });

    it('should retrieve topic tree', async () => {
      const response = await request(server)
        .get('/api/topics/tree');

      expect(response.status).toBe(200);
      expect(response.body.tree).toBeDefined();
      expect(Array.isArray(response.body.tree)).toBe(true);
    });

    it('should retrieve topic subtree', async () => {
      const response = await request(server)
        .get(`/api/topics/${rootTopicId}/subtree`);

      expect(response.status).toBe(200);
      expect(response.body.subtree).toBeDefined();
      expect(response.body.subtree.topic.id).toBe(rootTopicId);
      expect(Array.isArray(response.body.subtree.children)).toBe(true);
    });

    it('should find shortest path between topics', async () => {
      const response = await request(server)
        .get('/api/topics/path')
        .query({
          fromId: grandchildTopicId,
          toId: rootTopicId
        });

      expect(response.status).toBe(200);
      expect(response.body.path).toBeDefined();
      expect(response.body.distance).toBeDefined();
      expect(Array.isArray(response.body.path)).toBe(true);
    });

    it('should get path to root', async () => {
      const response = await request(server)
        .get(`/api/topics/${grandchildTopicId}/path-to-root`);

      expect(response.status).toBe(200);
      expect(response.body.path).toBeDefined();
      expect(Array.isArray(response.body.path)).toBe(true);
      expect(response.body.path[0].id).toBe(grandchildTopicId);
    });
  });

  describe('Resource Management', () => {
    let topicId: string;
    let resourceId: string;

    beforeAll(async () => {
      // Create a topic for resources
      const topicResponse = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Resource Topic',
          description: 'Topic for testing resources',
          content: 'Content for resource testing'
        });
      topicId = topicResponse.body.topic.id;
    });

    it('should allow editors to create resources', async () => {
      const response = await request(server)
        .post('/api/resources')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Test Resource',
          description: 'Test Resource Description',
          url: 'https://example.com/resource',
          type: ResourceType.ARTICLE,
          topicId: topicId
        });

      expect(response.status).toBe(201);
      expect(response.body.resource).toBeDefined();
      expect(response.body.resource.title).toBe('Test Resource');
      resourceId = response.body.resource.id;
    });

    it('should prevent viewers from creating resources', async () => {
      const response = await request(server)
        .post('/api/resources')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          title: 'Test Resource',
          description: 'Test Resource Description',
          url: 'https://example.com/resource',
          type: ResourceType.ARTICLE,
          topicId: topicId
        });

      expect(response.status).toBe(403);
    });

    it('should retrieve resources by topic', async () => {
      const response = await request(server)
        .get(`/api/resources/topic/${topicId}`);

      expect(response.status).toBe(200);
      expect(response.body.resources).toBeDefined();
      expect(Array.isArray(response.body.resources)).toBe(true);
      expect(response.body.resources.length).toBeGreaterThan(0);
    });

    it('should retrieve resources by type', async () => {
      const response = await request(server)
        .get(`/api/resources/type/${ResourceType.ARTICLE}`);

      expect(response.status).toBe(200);
      expect(response.body.resources).toBeDefined();
      expect(Array.isArray(response.body.resources)).toBe(true);
    });
  });

  describe('Search Functionality', () => {
    it('should search topics', async () => {
      const response = await request(server)
        .get('/api/topics/search')
        .query({ q: 'Programming' });

      expect(response.status).toBe(200);
      expect(response.body.topics).toBeDefined();
      expect(Array.isArray(response.body.topics)).toBe(true);
    });

    it('should search resources', async () => {
      const response = await request(server)
        .get('/api/resources/search')
        .query({ q: 'documentation' });

      expect(response.status).toBe(200);
      expect(response.body.resources).toBeDefined();
      expect(Array.isArray(response.body.resources)).toBe(true);
    });
  });

  describe('Statistics and Analytics', () => {
    it('should retrieve topic statistics', async () => {
      const response = await request(server)
        .get('/api/topics/stats');

      expect(response.status).toBe(200);
      expect(response.body.stats).toBeDefined();
      expect(response.body.stats.totalTopics).toBeDefined();
      expect(response.body.stats.rootTopics).toBeDefined();
    });

    it('should retrieve resource statistics', async () => {
      const response = await request(server)
        .get('/api/resources/stats');

      expect(response.status).toBe(200);
      expect(response.body.stats).toBeDefined();
      expect(response.body.stats.totalResources).toBeDefined();
    });
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(server)
        .get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('API Documentation', () => {
    it('should return API information', async () => {
      const response = await request(server)
        .get('/api');

      expect(response.status).toBe(200);
      expect(response.body.name).toBeDefined();
      expect(response.body.endpoints).toBeDefined();
      expect(response.body.features).toBeDefined();
    });
  });
});
