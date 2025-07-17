import { TopicRepository } from '../repositories/TopicRepository';
import { TopicComposite, TopicLeaf } from '../models/abstract';
import { ConcreteTopicVersionFactory } from '../factories/TopicVersionFactory';
import { ICreateTopicRequest, IUpdateTopicRequest, ITopicTreeNode, IPathResult } from '../interfaces';

export class TopicService {
  private versionFactory: ConcreteTopicVersionFactory;

  constructor(private topicRepository: TopicRepository) {
    this.versionFactory = new ConcreteTopicVersionFactory();
  }

  createTopic(topicData: ICreateTopicRequest, authorId: string) {
    // Validate parent topic exists if provided
    if (topicData.parentTopicId) {
      const parentTopic = this.topicRepository.findById(topicData.parentTopicId);
      if (!parentTopic) {
        throw new Error('Parent topic not found');
      }
    }

    const topic = this.topicRepository.create({
      title: topicData.title,
      description: topicData.description,
      content: topicData.content,
      parentTopicId: topicData.parentTopicId,
      authorId
    });

    return topic;
  }

  updateTopic(id: string, updates: IUpdateTopicRequest, authorId: string) {
    const topic = this.topicRepository.findById(id);
    if (!topic) {
      throw new Error('Topic not found');
    }

    // Validate parent topic exists if being changed
    if (updates.parentTopicId !== undefined && updates.parentTopicId !== topic.parentTopicId) {
      if (updates.parentTopicId) {
        const parentTopic = this.topicRepository.findById(updates.parentTopicId);
        if (!parentTopic) {
          throw new Error('Parent topic not found');
        }
      }
    }

    // Create version with factory pattern
    if (updates.versionNotes) {
      this.topicRepository.createVersion(topic, updates.versionNotes);
    }

    const updatedTopic = this.topicRepository.update(id, updates);
    if (!updatedTopic) {
      throw new Error('Failed to update topic');
    }

    return updatedTopic;
  }

  deleteTopic(id: string) {
    const topic = this.topicRepository.findById(id);
    if (!topic) {
      throw new Error('Topic not found');
    }

    // Check if topic has children
    const children = this.topicRepository.findByParentId(id);
    if (children.length > 0) {
      throw new Error('Cannot delete topic with child topics');
    }

    const success = this.topicRepository.delete(id);
    if (!success) {
      throw new Error('Failed to delete topic');
    }

    return { success: true };
  }

  getTopicById(id: string) {
    const topic = this.topicRepository.findById(id);
    if (!topic) {
      throw new Error('Topic not found');
    }
    return topic;
  }

  getAllTopics() {
    return this.topicRepository.findAll();
  }

  getTopicsByParent(parentId?: string) {
    return this.topicRepository.findByParentId(parentId);
  }

  getRootTopics() {
    return this.topicRepository.findRootTopics();
  }

  // Recursive topic retrieval using Composite pattern
  getTopicTree(rootTopicId?: string): ITopicTreeNode[] {
    const rootTopics = rootTopicId ? 
      [this.topicRepository.findById(rootTopicId)].filter(Boolean) : 
      this.topicRepository.findRootTopics();

    return rootTopics.map(topic => this.buildCompositeTree(topic!));
  }

  private buildCompositeTree(topic: any): ITopicTreeNode {
    const children = this.topicRepository.findByParentId(topic.id);
    
    if (children.length === 0) {
      // Create leaf node
      const leaf = new TopicLeaf(topic);
      return {
        topic: leaf.getTopic(),
        children: []
      };
    }

    // Create composite node
    const composite = new TopicComposite(topic);
    const childNodes = children.map(child => this.buildCompositeTree(child));
    
    return {
      topic: composite.getTopic(),
      children: childNodes
    };
  }

  // Get complete subtree for a topic
  getTopicSubtree(topicId: string): ITopicTreeNode {
    const topic = this.topicRepository.findById(topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    return this.buildCompositeTree(topic);
  }

  // Custom algorithm to find shortest path between topics
  findShortestPath(fromTopicId: string, toTopicId: string): IPathResult {
    const path = this.topicRepository.findShortestPath(fromTopicId, toTopicId);
    
    return {
      path,
      distance: path.length > 0 ? path.length - 1 : -1
    };
  }

  // Get all paths from topic to root
  getPathToRoot(topicId: string) {
    const topic = this.topicRepository.findById(topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    const path = [];
    let current = topic;

    while (current) {
      path.push(current);
      if (current.parentTopicId) {
        const parent = this.topicRepository.findById(current.parentTopicId);
        if (parent) {
          current = parent;
        } else {
          break;
        }
      } else {
        break;
      }
    }

    return path;
  }

  // Get topic versions
  getTopicVersions(topicId: string) {
    const topic = this.topicRepository.findById(topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }

    return this.topicRepository.getVersions(topicId);
  }

  getTopicVersion(topicId: string, version: number) {
    const versionData = this.topicRepository.getVersion(topicId, version);
    if (!versionData) {
      throw new Error('Topic version not found');
    }

    return versionData;
  }

  // Search topics by title or content
  searchTopics(query: string) {
    const allTopics = this.topicRepository.findAll();
    const lowercaseQuery = query.toLowerCase();

    return allTopics.filter(topic => 
      topic.title.toLowerCase().includes(lowercaseQuery) ||
      topic.description.toLowerCase().includes(lowercaseQuery) ||
      topic.content.toLowerCase().includes(lowercaseQuery)
    );
  }

  // Get topic statistics
  getTopicStats() {
    const allTopics = this.topicRepository.findAll();
    const rootTopics = this.topicRepository.findRootTopics();

    return {
      totalTopics: allTopics.length,
      rootTopics: rootTopics.length,
      maxDepth: this.calculateMaxDepth(),
      averageChildrenPerTopic: this.calculateAverageChildren()
    };
  }

  private calculateMaxDepth(): number {
    let maxDepth = 0;
    const rootTopics = this.topicRepository.findRootTopics();

    for (const rootTopic of rootTopics) {
      maxDepth = Math.max(maxDepth, this.getTopicDepth(rootTopic.id, 1));
    }

    return maxDepth;
  }

  private getTopicDepth(topicId: string, currentDepth: number): number {
    const children = this.topicRepository.findByParentId(topicId);
    if (children.length === 0) {
      return currentDepth;
    }

    let maxChildDepth = currentDepth;
    for (const child of children) {
      maxChildDepth = Math.max(maxChildDepth, this.getTopicDepth(child.id, currentDepth + 1));
    }

    return maxChildDepth;
  }

  private calculateAverageChildren(): number {
    const allTopics = this.topicRepository.findAll();
    let totalChildren = 0;

    for (const topic of allTopics) {
      const children = this.topicRepository.findByParentId(topic.id);
      totalChildren += children.length;
    }

    return allTopics.length > 0 ? totalChildren / allTopics.length : 0;
  }
}
