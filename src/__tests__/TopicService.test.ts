import { TopicRepository } from '../repositories/TopicRepository';
import { TopicService } from '../services/TopicService';
import { UserRole } from '../interfaces';

describe('TopicService', () => {
  let topicRepository: TopicRepository;
  let topicService: TopicService;
  const authorId = 'test-author-id';

  beforeEach(() => {
    topicRepository = new TopicRepository();
    topicService = new TopicService(topicRepository);
  });

  describe('createTopic', () => {
    it('should create a root topic successfully', () => {
      const topicData = {
        title: 'Test Topic',
        description: 'Test Description',
        content: 'Test Content'
      };

      const topic = topicService.createTopic(topicData, authorId);

      expect(topic).toBeDefined();
      expect(topic.title).toBe(topicData.title);
      expect(topic.description).toBe(topicData.description);
      expect(topic.content).toBe(topicData.content);
      expect(topic.parentTopicId).toBeUndefined();
      expect(topic.version).toBe(1);
      expect(topic.isActive).toBe(true);
      expect(topic.authorId).toBe(authorId);
    });

    it('should create a child topic successfully', () => {
      const parentTopic = topicService.createTopic({
        title: 'Parent Topic',
        description: 'Parent Description',
        content: 'Parent Content'
      }, authorId);

      const childTopicData = {
        title: 'Child Topic',
        description: 'Child Description',
        content: 'Child Content',
        parentTopicId: parentTopic.id
      };

      const childTopic = topicService.createTopic(childTopicData, authorId);

      expect(childTopic).toBeDefined();
      expect(childTopic.parentTopicId).toBe(parentTopic.id);
    });

    it('should throw error if parent topic does not exist', () => {
      const topicData = {
        title: 'Test Topic',
        description: 'Test Description',
        content: 'Test Content',
        parentTopicId: 'non-existent-id'
      };

      expect(() => topicService.createTopic(topicData, authorId))
        .toThrow('Parent topic not found');
    });
  });

  describe('updateTopic', () => {
    it('should update topic and create version', () => {
      const topic = topicService.createTopic({
        title: 'Original Title',
        description: 'Original Description',
        content: 'Original Content'
      }, authorId);

      const updates = {
        title: 'Updated Title',
        description: 'Updated Description',
        versionNotes: 'Updated title and description'
      };

      const updatedTopic = topicService.updateTopic(topic.id, updates, authorId);

      expect(updatedTopic).toBeDefined();
      expect(updatedTopic.title).toBe(updates.title);
      expect(updatedTopic.description).toBe(updates.description);
      expect(updatedTopic.version).toBe(2);

      // Check if version was created
      const versions = topicService.getTopicVersions(topic.id);
      expect(versions.length).toBeGreaterThanOrEqual(1);
      expect(versions.find(v => v.title === 'Original Title')).toBeDefined();
    });

    it('should throw error if topic does not exist', () => {
      expect(() => topicService.updateTopic('non-existent-id', { title: 'New Title' }, authorId))
        .toThrow('Topic not found');
    });
  });

  describe('getTopicTree', () => {
    it('should return complete topic tree', () => {
      const root1 = topicService.createTopic({
        title: 'Root 1',
        description: 'Root 1 Description',
        content: 'Root 1 Content'
      }, authorId);

      const root2 = topicService.createTopic({
        title: 'Root 2',
        description: 'Root 2 Description',
        content: 'Root 2 Content'
      }, authorId);

      const child1 = topicService.createTopic({
        title: 'Child 1',
        description: 'Child 1 Description',
        content: 'Child 1 Content',
        parentTopicId: root1.id
      }, authorId);

      const grandchild1 = topicService.createTopic({
        title: 'Grandchild 1',
        description: 'Grandchild 1 Description',
        content: 'Grandchild 1 Content',
        parentTopicId: child1.id
      }, authorId);

      const tree = topicService.getTopicTree();

      expect(tree).toHaveLength(2);
      expect(tree[0]?.topic.title).toBe('Root 1');
      expect(tree[0]?.children).toHaveLength(1);
      expect(tree[0]?.children[0]?.topic.title).toBe('Child 1');
      expect(tree[0]?.children[0]?.children).toHaveLength(1);
      expect(tree[0]?.children[0]?.children[0]?.topic.title).toBe('Grandchild 1');
      expect(tree[1]?.topic.title).toBe('Root 2');
      expect(tree[1]?.children).toHaveLength(0);
    });
  });

  describe('findShortestPath', () => {
    it('should find shortest path between related topics', () => {
      const root = topicService.createTopic({
        title: 'Root',
        description: 'Root Description',
        content: 'Root Content'
      }, authorId);

      const child1 = topicService.createTopic({
        title: 'Child 1',
        description: 'Child 1 Description',
        content: 'Child 1 Content',
        parentTopicId: root.id
      }, authorId);

      const child2 = topicService.createTopic({
        title: 'Child 2',
        description: 'Child 2 Description',
        content: 'Child 2 Content',
        parentTopicId: root.id
      }, authorId);

      const grandchild1 = topicService.createTopic({
        title: 'Grandchild 1',
        description: 'Grandchild 1 Description',
        content: 'Grandchild 1 Content',
        parentTopicId: child1.id
      }, authorId);

      const result = topicService.findShortestPath(grandchild1.id, child2.id);

      // Path should exist and have reasonable length
      expect(result.path.length).toBeGreaterThanOrEqual(3);
      expect(result.distance).toBe(3);
      
      // Path should connect source to target through root
      const pathIds = result.path.map(node => node.id);
      expect(pathIds).toContain(grandchild1.id);
      expect(pathIds).toContain(child2.id);
      expect(pathIds).toContain(root.id);
      
      // Verify the path connects the correct start and end points
      const pathContainsStart = pathIds.includes(grandchild1.id);
      const pathContainsEnd = pathIds.includes(child2.id);
      expect(pathContainsStart).toBe(true);
      expect(pathContainsEnd).toBe(true);
    });

    it('should return same topic if from and to are identical', () => {
      const topic = topicService.createTopic({
        title: 'Test Topic',
        description: 'Test Description',
        content: 'Test Content'
      }, authorId);

      const result = topicService.findShortestPath(topic.id, topic.id);

      expect(result.path).toHaveLength(1);
      expect(result.distance).toBe(0);
      expect(result.path[0]?.id).toBe(topic.id);
    });

    it('should return empty path for unrelated topics', () => {
      const topic1 = topicService.createTopic({
        title: 'Topic 1',
        description: 'Topic 1 Description',
        content: 'Topic 1 Content'
      }, authorId);

      const topic2 = topicService.createTopic({
        title: 'Topic 2',
        description: 'Topic 2 Description',
        content: 'Topic 2 Content'
      }, authorId);

      const result = topicService.findShortestPath(topic1.id, topic2.id);

      expect(result.path).toHaveLength(0);
      expect(result.distance).toBe(-1);
    });
  });

  describe('searchTopics', () => {
    beforeEach(() => {
      topicService.createTopic({
        title: 'JavaScript Basics',
        description: 'Learn JavaScript fundamentals',
        content: 'Variables, functions, and objects in JavaScript'
      }, authorId);

      topicService.createTopic({
        title: 'TypeScript Advanced',
        description: 'Advanced TypeScript concepts',
        content: 'Generics, decorators, and type system in TypeScript'
      }, authorId);

      topicService.createTopic({
        title: 'Python Programming',
        description: 'Python programming language',
        content: 'Syntax, data structures, and algorithms in Python'
      }, authorId);
    });

    it('should find topics by title', () => {
      const results = topicService.searchTopics('JavaScript');
      expect(results).toHaveLength(1);
      expect(results[0]?.title).toBe('JavaScript Basics');
    });

    it('should find topics by description', () => {
      const results = topicService.searchTopics('Advanced');
      expect(results).toHaveLength(1);
      expect(results[0]?.title).toBe('TypeScript Advanced');
    });

    it('should find topics by content', () => {
      const results = topicService.searchTopics('algorithms');
      expect(results).toHaveLength(1);
      expect(results[0]?.title).toBe('Python Programming');
    });

    it('should be case insensitive', () => {
      const results = topicService.searchTopics('typescript');
      expect(results).toHaveLength(1);
      expect(results[0]?.title).toBe('TypeScript Advanced');
    });

    it('should return empty array for no matches', () => {
      const results = topicService.searchTopics('nonexistent');
      expect(results).toHaveLength(0);
    });
  });

  describe('getTopicStats', () => {
    it('should return correct statistics', () => {
      const root1 = topicService.createTopic({
        title: 'Root 1',
        description: 'Root 1 Description',
        content: 'Root 1 Content'
      }, authorId);

      const root2 = topicService.createTopic({
        title: 'Root 2',
        description: 'Root 2 Description',
        content: 'Root 2 Content'
      }, authorId);

      const child1 = topicService.createTopic({
        title: 'Child 1',
        description: 'Child 1 Description',
        content: 'Child 1 Content',
        parentTopicId: root1.id
      }, authorId);

      const stats = topicService.getTopicStats();

      expect(stats.totalTopics).toBe(3);
      expect(stats.rootTopics).toBe(2);
      expect(stats.maxDepth).toBe(2);
      expect(stats.averageChildrenPerTopic).toBeCloseTo(0.33, 2);
    });
  });
});
