import request from 'supertest';
import Application from '../app';
import { UserRole, ResourceType } from '../interfaces';

describe('Complete API Test Coverage', () => {
  let app: Application;
  let server: any;
  let adminToken: string;
  let editorToken: string;
  let viewerToken: string;
  let testUserId: string;
  let testTopicId: string;
  let testResourceId: string;

  beforeAll(async () => {
    app = new Application(0);
    server = app.getApp();

    // Get authentication tokens
    const adminLogin = await request(server)
      .post('/api/users/login')
      .send({ username: 'admin', password: 'admin123' });
    adminToken = adminLogin.body.token;

    const editorLogin = await request(server)
      .post('/api/users/login')
      .send({ username: 'editor', password: 'editor123' });
    editorToken = editorLogin.body.token;

    const viewerLogin = await request(server)
      .post('/api/users/login')
      .send({ username: 'viewer', password: 'viewer123' });
    viewerToken = viewerLogin.body.token;
  });

  describe('User Management API', () => {
    it('should create a new user with all roles', async () => {
      for (const role of Object.values(UserRole)) {
        const response = await request(server)
          .post('/api/users/register')
          .send({
            username: `test-${role}`,
            email: `test-${role}@example.com`,
            password: 'password123',
            role: role
          });

        expect(response.status).toBe(201);
        expect(response.body.user.role).toBe(role);
        
        if (role === UserRole.ADMIN) {
          testUserId = response.body.user.id;
        }
      }
    });

    it('should handle duplicate username registration', async () => {
      await request(server)
        .post('/api/users/register')
        .send({
          username: 'duplicate-user',
          email: 'duplicate1@example.com',
          password: 'password123',
          role: UserRole.VIEWER
        });

      const response = await request(server)
        .post('/api/users/register')
        .send({
          username: 'duplicate-user',
          email: 'duplicate2@example.com',
          password: 'password123',
          role: UserRole.VIEWER
        });

      expect(response.status).toBe(409);
    });

    it('should handle duplicate email registration', async () => {
      await request(server)
        .post('/api/users/register')
        .send({
          username: 'user1',
          email: 'duplicate@example.com',
          password: 'password123',
          role: UserRole.VIEWER
        });

      const response = await request(server)
        .post('/api/users/register')
        .send({
          username: 'user2',
          email: 'duplicate@example.com',
          password: 'password123',
          role: UserRole.VIEWER
        });

      expect(response.status).toBe(409);
    });

    it('should validate required fields for registration', async () => {
      const response = await request(server)
        .post('/api/users/register')
        .send({
          username: 'incomplete'
        });

      expect(response.status).toBe(400);
    });

    it('should validate required fields for login', async () => {
      const response = await request(server)
        .post('/api/users/login')
        .send({
          username: 'admin'
        });

      expect(response.status).toBe(400);
    });

    it('should get user profile with valid token', async () => {
      const response = await request(server)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.user.username).toBe('admin');
    });

    it('should reject profile access without token', async () => {
      const response = await request(server)
        .get('/api/users/profile');

      expect(response.status).toBe(401);
    });

    it('should get specific user by ID (admin only)', async () => {
      const response = await request(server)
        .get(`/api/users/${testUserId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.user.id).toBe(testUserId);
    });

    it('should update user (admin only)', async () => {
      const response = await request(server)
        .put(`/api/users/${testUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          role: UserRole.EDITOR
        });

      expect(response.status).toBe(200);
      expect(response.body.user.role).toBe(UserRole.EDITOR);
    });

    it('should get users by role', async () => {
      const response = await request(server)
        .get(`/api/users/role/${UserRole.ADMIN}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.users)).toBe(true);
    });

    it('should reject invalid role query', async () => {
      const response = await request(server)
        .get('/api/users/role/invalid-role')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(400);
    });
  });

  describe('Topic Management API', () => {
    it('should create topics with various configurations', async () => {
      // Create root topic
      const rootResponse = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'API Test Root Topic',
          description: 'Root topic for API testing',
          content: 'This is the root topic content for comprehensive API testing.'
        });

      expect(rootResponse.status).toBe(201);
      testTopicId = rootResponse.body.topic.id;

      // Create child topic
      const childResponse = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Child Topic',
          description: 'Child topic description',
          content: 'Child topic content',
          parentTopicId: testTopicId
        });

      expect(childResponse.status).toBe(201);
      expect(childResponse.body.topic.parentTopicId).toBe(testTopicId);
    });

    it('should validate required fields for topic creation', async () => {
      const response = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Incomplete Topic'
        });

      expect(response.status).toBe(400);
    });

    it('should reject topic creation with invalid parent', async () => {
      const response = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Invalid Parent Topic',
          description: 'Topic with invalid parent',
          content: 'Content',
          parentTopicId: 'non-existent-id'
        });

      expect(response.status).toBe(404);
    });

    it('should update topic with version creation', async () => {
      const response = await request(server)
        .put(`/api/topics/${testTopicId}`)
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Updated API Test Topic',
          description: 'Updated description for testing',
          versionNotes: 'Updated for comprehensive API testing'
        });

      expect(response.status).toBe(200);
      expect(response.body.topic.title).toBe('Updated API Test Topic');
      expect(response.body.topic.version).toBe(2);
    });

    it('should get topic versions', async () => {
      const response = await request(server)
        .get(`/api/topics/${testTopicId}/versions`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.versions)).toBe(true);
      expect(response.body.versions.length).toBeGreaterThan(0);
    });

    it('should get specific topic version', async () => {
      const response = await request(server)
        .get(`/api/topics/${testTopicId}/versions/1`);

      expect(response.status).toBe(200);
      expect(response.body.version).toBeDefined();
    });

    it('should handle invalid version number', async () => {
      const response = await request(server)
        .get(`/api/topics/${testTopicId}/versions/invalid`);

      expect(response.status).toBe(400);
    });

    it('should get topics by parent ID', async () => {
      const response = await request(server)
        .get(`/api/topics/parent/${testTopicId}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.topics)).toBe(true);
    });

    it('should get root topics', async () => {
      const response = await request(server)
        .get('/api/topics/root');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.topics)).toBe(true);
    });

    it('should search topics with various queries', async () => {
      const searchTerms = ['API', 'test', 'root', 'nonexistent'];
      
      for (const term of searchTerms) {
        const response = await request(server)
          .get('/api/topics/search')
          .query({ q: term });

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.topics)).toBe(true);
      }
    });

    it('should handle missing search query', async () => {
      const response = await request(server)
        .get('/api/topics/search');

      expect(response.status).toBe(400);
    });

    it('should prevent deletion of topics with children', async () => {
      const response = await request(server)
        .delete(`/api/topics/${testTopicId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(500);
    });
  });

  describe('Resource Management API', () => {
    it('should create resources of all types', async () => {
      const resourceTypes = Object.values(ResourceType);
      
      for (const type of resourceTypes) {
        const response = await request(server)
          .post('/api/resources')
          .set('Authorization', `Bearer ${editorToken}`)
          .send({
            title: `Test ${type} Resource`,
            description: `A test ${type} resource for API testing`,
            url: `https://example.com/${type}`,
            type: type,
            topicId: testTopicId
          });

        expect(response.status).toBe(201);
        expect(response.body.resource.type).toBe(type);
        
        if (type === ResourceType.ARTICLE) {
          testResourceId = response.body.resource.id;
        }
      }
    });

    it('should validate required fields for resource creation', async () => {
      const response = await request(server)
        .post('/api/resources')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Incomplete Resource'
        });

      expect(response.status).toBe(400);
    });

    it('should reject resource creation with invalid topic', async () => {
      const response = await request(server)
        .post('/api/resources')
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Invalid Topic Resource',
          description: 'Resource with invalid topic',
          url: 'https://example.com',
          type: ResourceType.ARTICLE,
          topicId: 'non-existent-topic-id'
        });

      expect(response.status).toBe(404);
    });

    it('should update resource', async () => {
      const response = await request(server)
        .put(`/api/resources/${testResourceId}`)
        .set('Authorization', `Bearer ${editorToken}`)
        .send({
          title: 'Updated Test Resource',
          description: 'Updated description for testing'
        });

      expect(response.status).toBe(200);
      expect(response.body.resource.title).toBe('Updated Test Resource');
    });

    it('should get resources by type', async () => {
      for (const type of Object.values(ResourceType)) {
        const response = await request(server)
          .get(`/api/resources/type/${type}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.resources)).toBe(true);
      }
    });

    it('should reject invalid resource type', async () => {
      const response = await request(server)
        .get('/api/resources/type/invalid-type');

      expect(response.status).toBe(400);
    });

    it('should get resources by author', async () => {
      // Get admin user ID
      const adminProfile = await request(server)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${adminToken}`);

      const response = await request(server)
        .get(`/api/resources/author/${adminProfile.body.user.id}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.resources)).toBe(true);
    });

    it('should get resources recursively', async () => {
      const response = await request(server)
        .get(`/api/resources/topic/${testTopicId}/recursive`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.resources)).toBe(true);
    });

    it('should search resources', async () => {
      const response = await request(server)
        .get('/api/resources/search')
        .query({ q: 'test' });

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.resources)).toBe(true);
    });

    it('should handle missing resource search query', async () => {
      const response = await request(server)
        .get('/api/resources/search');

      expect(response.status).toBe(400);
    });

    it('should get resource statistics', async () => {
      const response = await request(server)
        .get('/api/resources/stats');

      expect(response.status).toBe(200);
      expect(response.body.stats.totalResources).toBeDefined();
      expect(response.body.stats.byType).toBeDefined();
    });
  });

  describe('Authorization and Security', () => {
    it('should enforce authentication on protected routes', async () => {
      const protectedRoutes = [
        { method: 'post', path: '/api/topics' },
        { method: 'put', path: `/api/topics/${testTopicId}` },
        { method: 'delete', path: `/api/topics/${testTopicId}` },
        { method: 'post', path: '/api/resources' },
        { method: 'put', path: `/api/resources/${testResourceId}` },
        { method: 'delete', path: `/api/resources/${testResourceId}` }
      ];

      for (const route of protectedRoutes) {
        let response;
        if (route.method === 'post') {
          response = await request(server).post(route.path);
        } else if (route.method === 'put') {
          response = await request(server).put(route.path);
        } else if (route.method === 'delete') {
          response = await request(server).delete(route.path);
        } else {
          response = await request(server).get(route.path);
        }
        expect([401, 403]).toContain(response.status);
      }
    });

    it('should enforce role-based access control', async () => {
      // Viewer trying to create content
      const viewerCreateTopic = await request(server)
        .post('/api/topics')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          title: 'Unauthorized Topic',
          description: 'This should fail',
          content: 'Content'
        });

      expect(viewerCreateTopic.status).toBe(403);

      // Editor trying to access admin routes
      const editorAdminAccess = await request(server)
        .get('/api/users')
        .set('Authorization', `Bearer ${editorToken}`);

      expect(editorAdminAccess.status).toBe(403);
    });

    it('should handle invalid tokens', async () => {
      const response = await request(server)
        .get('/api/users/profile')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
    });

    it('should handle missing authorization header', async () => {
      const response = await request(server)
        .post('/api/topics')
        .send({
          title: 'Test Topic',
          description: 'Test Description',
          content: 'Test Content'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 for non-existent routes', async () => {
      const response = await request(server)
        .get('/api/nonexistent');

      expect(response.status).toBe(404);
    });

    it('should handle invalid topic IDs', async () => {
      const response = await request(server)
        .get('/api/topics/invalid-id');

      expect(response.status).toBe(404);
    });

    it('should handle invalid resource IDs', async () => {
      const response = await request(server)
        .get('/api/resources/invalid-id');

      expect(response.status).toBe(404);
    });

    it('should handle invalid user IDs', async () => {
      const response = await request(server)
        .get('/api/users/invalid-id')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('Data Validation', () => {
    it('should validate topic creation parameters', async () => {
      const invalidRequests = [
        { title: '' }, // Empty title
        { title: 'Valid', description: '' }, // Empty description
        { title: 'Valid', description: 'Valid', content: '' }, // Empty content
      ];

      for (const invalidData of invalidRequests) {
        const response = await request(server)
          .post('/api/topics')
          .set('Authorization', `Bearer ${editorToken}`)
          .send(invalidData);

        expect(response.status).toBe(400);
      }
    });

    it('should validate resource creation parameters', async () => {
      const invalidRequests = [
        { title: '', description: 'Valid', url: 'https://example.com', type: ResourceType.ARTICLE, topicId: testTopicId },
        { title: 'Valid', description: '', url: 'https://example.com', type: ResourceType.ARTICLE, topicId: testTopicId },
        { title: 'Valid', description: 'Valid', url: '', type: ResourceType.ARTICLE, topicId: testTopicId },
        { title: 'Valid', description: 'Valid', url: 'https://example.com', type: ResourceType.ARTICLE, topicId: '' },
      ];

      for (const invalidData of invalidRequests) {
        const response = await request(server)
          .post('/api/resources')
          .set('Authorization', `Bearer ${editorToken}`)
          .send(invalidData);

        expect(response.status).toBe(400);
      }
    });
  });

  describe('Performance and Edge Cases', () => {
    it('should handle large topic trees', async () => {
      let parentId = testTopicId;
      
      // Create a deep hierarchy
      for (let i = 0; i < 5; i++) {
        const response = await request(server)
          .post('/api/topics')
          .set('Authorization', `Bearer ${editorToken}`)
          .send({
            title: `Deep Topic Level ${i}`,
            description: `Description for level ${i}`,
            content: `Content for level ${i}`,
            parentTopicId: parentId
          });

        expect(response.status).toBe(201);
        parentId = response.body.topic.id;
      }

      // Test tree retrieval
      const treeResponse = await request(server)
        .get('/api/topics/tree');

      expect(treeResponse.status).toBe(200);
    });

    it('should handle empty search results gracefully', async () => {
      const response = await request(server)
        .get('/api/topics/search')
        .query({ q: 'definitely-nonexistent-search-term-12345' });

      expect(response.status).toBe(200);
      expect(response.body.topics).toHaveLength(0);
    });

    it('should handle special characters in search', async () => {
      const specialChars = ['@', '#', '$', '%', '^', '&', '*'];
      
      for (const char of specialChars) {
        const response = await request(server)
          .get('/api/topics/search')
          .query({ q: char });

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.topics)).toBe(true);
      }
    });
  });

  describe('API Documentation and Health', () => {
    it('should provide API documentation', async () => {
      const response = await request(server)
        .get('/api');

      expect(response.status).toBe(200);
      expect(response.body.name).toBeDefined();
      expect(response.body.endpoints).toBeDefined();
      expect(response.body.features).toBeDefined();
    });

    it('should provide health check', async () => {
      const response = await request(server)
        .get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
      expect(response.body.timestamp).toBeDefined();
      expect(response.body.uptime).toBeDefined();
    });
  });

  describe('Cleanup', () => {
    it('should delete test resources (admin only)', async () => {
      const response = await request(server)
        .delete(`/api/resources/${testResourceId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });

    it('should delete test users (admin only)', async () => {
      const response = await request(server)
        .delete(`/api/users/${testUserId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });
  });
});
