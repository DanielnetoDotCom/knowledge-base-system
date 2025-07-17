import { BaseRepository } from '../models/abstract';
import { Topic, TopicVersion } from '../models/Topic';
import { ITopic, ITopicTreeNode } from '../interfaces';

export class TopicRepository extends BaseRepository<Topic> {
  private versions: Map<string, TopicVersion[]> = new Map();

  create(topicData: Omit<ITopic, 'id' | 'createdAt' | 'updatedAt' | 'version' | 'isActive'>): Topic {
    const topic = new Topic(
      topicData.title,
      topicData.description,
      topicData.content,
      topicData.authorId,
      topicData.parentTopicId
    );
    this.items.set(topic.id, topic);
    return topic;
  }

  update(id: string, updates: Partial<Topic>): Topic | null {
    const topic = this.items.get(id);
    if (!topic) return null;

    // Create a version before updating
    this.createVersion(topic);
    
    topic.update(updates);
    topic.incrementVersion();
    this.items.set(id, topic);
    return topic;
  }

  delete(id: string): boolean {
    const topic = this.items.get(id);
    if (topic) {
      topic.deactivate();
      return true;
    }
    return false;
  }

  findById(id: string): Topic | null {
    const topic = this.items.get(id);
    return topic && topic.isActive ? topic : null;
  }

  findAll(): Topic[] {
    return Array.from(this.items.values()).filter(topic => topic.isActive);
  }

  findByParentId(parentId: string | undefined): Topic[] {
    return Array.from(this.items.values()).filter(
      topic => topic.isActive && topic.parentTopicId === parentId
    );
  }

  findRootTopics(): Topic[] {
    return this.findByParentId(undefined);
  }

  getTopicTree(topicId?: string): ITopicTreeNode[] {
    const rootTopics = topicId ? 
      this.findByParentId(topicId) : 
      this.findRootTopics();

    return rootTopics.map(topic => this.buildTopicTree(topic));
  }

  private buildTopicTree(topic: Topic): ITopicTreeNode {
    const children = this.findByParentId(topic.id);
    return {
      topic,
      children: children.map(child => this.buildTopicTree(child))
    };
  }

  createVersion(topic: Topic, versionNotes?: string): TopicVersion {
    const version = new TopicVersion(topic, versionNotes);
    
    if (!this.versions.has(topic.id)) {
      this.versions.set(topic.id, []);
    }
    
    this.versions.get(topic.id)!.push(version);
    return version;
  }

  getVersions(topicId: string): TopicVersion[] {
    return this.versions.get(topicId) || [];
  }

  getVersion(topicId: string, version: number): TopicVersion | null {
    const versions = this.versions.get(topicId);
    if (!versions) return null;
    
    return versions.find(v => v.version === version) || null;
  }

  // Custom algorithm to find shortest path between two topics
  findShortestPath(fromTopicId: string, toTopicId: string): Topic[] {
    const fromTopic = this.findById(fromTopicId);
    const toTopic = this.findById(toTopicId);
    
    if (!fromTopic || !toTopic) {
      return [];
    }

    // If same topic, return it
    if (fromTopicId === toTopicId) {
      return [fromTopic];
    }

    // Find common ancestor and build path
    const fromPath = this.getPathToRoot(fromTopic);
    const toPath = this.getPathToRoot(toTopic);

    // Find the lowest common ancestor
    const commonAncestor = this.findLowestCommonAncestor(fromPath, toPath);
    
    if (!commonAncestor) {
      return []; // No path exists
    }

    // Build the shortest path
    const fromToAncestor = this.getPathBetween(fromTopic, commonAncestor);
    const ancestorToTo = this.getPathBetween(commonAncestor, toTopic);

    // Reverse the first path and combine
    fromToAncestor.reverse();
    return [...fromToAncestor, ...ancestorToTo.slice(1)];
  }

  private getPathToRoot(topic: Topic): Topic[] {
    const path: Topic[] = [topic];
    let current = topic;

    while (current.parentTopicId) {
      const parent = this.findById(current.parentTopicId);
      if (!parent) break;
      path.push(parent);
      current = parent;
    }

    return path;
  }

  private findLowestCommonAncestor(path1: Topic[], path2: Topic[]): Topic | null {
    const set1 = new Set(path1.map(t => t.id));
    
    for (const topic of path2) {
      if (set1.has(topic.id)) {
        return topic;
      }
    }
    
    return null;
  }

  private getPathBetween(from: Topic, to: Topic): Topic[] {
    if (from.id === to.id) {
      return [from];
    }

    const visited = new Set<string>();
    const queue: { topic: Topic; path: Topic[] }[] = [{ topic: from, path: [from] }];

    while (queue.length > 0) {
      const { topic, path } = queue.shift()!;
      
      if (visited.has(topic.id)) {
        continue;
      }
      
      visited.add(topic.id);

      if (topic.id === to.id) {
        return path;
      }

      // Add parent
      if (topic.parentTopicId) {
        const parent = this.findById(topic.parentTopicId);
        if (parent && !visited.has(parent.id)) {
          queue.push({ topic: parent, path: [...path, parent] });
        }
      }

      // Add children
      const children = this.findByParentId(topic.id);
      for (const child of children) {
        if (!visited.has(child.id)) {
          queue.push({ topic: child, path: [...path, child] });
        }
      }
    }

    return [];
  }
}
