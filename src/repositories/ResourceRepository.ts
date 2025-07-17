import { BaseRepository } from '../models/abstract';
import { Resource } from '../models/Resource';
import { IResource, ResourceType } from '../interfaces';

export class ResourceRepository extends BaseRepository<Resource> {
  create(resourceData: Omit<IResource, 'id' | 'createdAt' | 'updatedAt'>): Resource {
    const resource = new Resource(
      resourceData.title,
      resourceData.description,
      resourceData.url,
      resourceData.type,
      resourceData.topicId,
      resourceData.authorId
    );
    this.items.set(resource.id, resource);
    return resource;
  }

  update(id: string, updates: Partial<Resource>): Resource | null {
    const resource = this.items.get(id);
    if (!resource) return null;

    resource.update(updates);
    this.items.set(id, resource);
    return resource;
  }

  delete(id: string): boolean {
    return this.items.delete(id);
  }

  findById(id: string): Resource | null {
    return this.items.get(id) || null;
  }

  findAll(): Resource[] {
    return Array.from(this.items.values());
  }

  findByTopicId(topicId: string): Resource[] {
    return Array.from(this.items.values()).filter(
      resource => resource.topicId === topicId
    );
  }

  findByType(type: ResourceType): Resource[] {
    return Array.from(this.items.values()).filter(
      resource => resource.type === type
    );
  }

  findByAuthorId(authorId: string): Resource[] {
    return Array.from(this.items.values()).filter(
      resource => resource.authorId === authorId
    );
  }
}
