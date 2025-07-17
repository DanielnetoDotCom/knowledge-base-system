import { ResourceRepository } from '../repositories/ResourceRepository';
import { TopicRepository } from '../repositories/TopicRepository';
import { Resource } from '../models/Resource';
import { ICreateResourceRequest, ResourceType } from '../interfaces';

export class ResourceService {
  constructor(
    private resourceRepository: ResourceRepository,
    private topicRepository: TopicRepository
  ) {}

  createResource(resourceData: ICreateResourceRequest, authorId: string) {
    // Validate topic exists
    const topic = this.topicRepository.findById(resourceData.topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    const resource = this.resourceRepository.create({
      title: resourceData.title,
      description: resourceData.description,
      url: resourceData.url,
      type: resourceData.type,
      topicId: resourceData.topicId,
      authorId
    });

    return resource;
  }

  updateResource(id: string, updates: Partial<{
    title: string;
    description: string;
    url: string;
    type: ResourceType;
  }>) {
    const resource = this.resourceRepository.update(id, updates);
    if (!resource) {
      throw new Error('Resource not found');
    }
    return resource;
  }

  deleteResource(id: string) {
    const success = this.resourceRepository.delete(id);
    if (!success) {
      throw new Error('Resource not found');
    }
    return { success: true };
  }

  getResourceById(id: string) {
    const resource = this.resourceRepository.findById(id);
    if (!resource) {
      throw new Error('Resource not found');
    }
    return resource;
  }

  getAllResources() {
    return this.resourceRepository.findAll();
  }

  getResourcesByTopic(topicId: string) {
    // Validate topic exists
    const topic = this.topicRepository.findById(topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    return this.resourceRepository.findByTopicId(topicId);
  }

  getResourcesByType(type: ResourceType) {
    return this.resourceRepository.findByType(type);
  }

  getResourcesByAuthor(authorId: string) {
    return this.resourceRepository.findByAuthorId(authorId);
  }

  // Get resources for a topic and all its subtopics
  getResourcesRecursive(topicId: string) {
    const topic = this.topicRepository.findById(topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    const allResources: Resource[] = [];
    const visited = new Set<string>();
    
    this.collectResourcesRecursive(topicId, allResources, visited);
    
    return allResources;
  }

  private collectResourcesRecursive(topicId: string, resources: Resource[], visited: Set<string>) {
    if (visited.has(topicId)) return;
    visited.add(topicId);

    // Get resources for current topic
    const topicResources = this.resourceRepository.findByTopicId(topicId);
    resources.push(...topicResources);

    // Get resources for child topics
    const childTopics = this.topicRepository.findByParentId(topicId);
    for (const childTopic of childTopics) {
      this.collectResourcesRecursive(childTopic.id, resources, visited);
    }
  }

  // Search resources by title or description
  searchResources(query: string) {
    const allResources = this.resourceRepository.findAll();
    const lowercaseQuery = query.toLowerCase();

    return allResources.filter(resource => 
      resource.title.toLowerCase().includes(lowercaseQuery) ||
      resource.description.toLowerCase().includes(lowercaseQuery)
    );
  }

  // Get resource statistics
  getResourceStats() {
    const allResources = this.resourceRepository.findAll();
    const typeStats = new Map<ResourceType, number>();

    for (const resource of allResources) {
      typeStats.set(resource.type, (typeStats.get(resource.type) || 0) + 1);
    }

    return {
      totalResources: allResources.length,
      byType: Object.fromEntries(typeStats)
    };
  }
}
