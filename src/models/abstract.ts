// Abstract base classes and design pattern implementations

import { IEntity, ITopic, ITopicTreeNode, UserRole } from '../interfaces';

// Abstract Entity base class
export abstract class BaseEntity implements IEntity {
  public id: string;
  public createdAt: Date;
  public updatedAt: Date;

  constructor(id: string) {
    this.id = id;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  protected updateTimestamp(): void {
    this.updatedAt = new Date();
  }
}

// Abstract Repository pattern
export abstract class BaseRepository<T extends IEntity> {
  protected items: Map<string, T> = new Map();

  abstract create(item: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): T;
  abstract update(id: string, updates: Partial<T>): T | null;
  abstract delete(id: string): boolean;
  abstract findById(id: string): T | null;
  abstract findAll(): T[];

  protected generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}

// Strategy Pattern for Authentication
export abstract class AuthenticationStrategy {
  abstract authenticate(credentials: any): Promise<boolean>;
  abstract getUser(credentials: any): Promise<any>;
}

// Strategy Pattern for Authorization
export abstract class AuthorizationStrategy {
  abstract authorize(userRole: UserRole, action: string, resource?: string): boolean;
}

// Factory Pattern for Topic Versioning
export abstract class TopicVersionFactory {
  abstract createVersion(originalTopic: ITopic, updates: Partial<ITopic>, versionNotes?: string): ITopic;
}

// Composite Pattern for Topic Hierarchy
export abstract class TopicComponent {
  abstract add(component: TopicComponent): void;
  abstract remove(component: TopicComponent): void;
  abstract getChild(index: number): TopicComponent | null;
  abstract operation(): void;
  abstract getTopic(): ITopic;
  abstract getChildren(): TopicComponent[];
}

// Concrete Composite implementation
export class TopicComposite extends TopicComponent {
  private children: TopicComponent[] = [];
  private topic: ITopic;

  constructor(topic: ITopic) {
    super();
    this.topic = topic;
  }

  add(component: TopicComponent): void {
    this.children.push(component);
  }

  remove(component: TopicComponent): void {
    const index = this.children.indexOf(component);
    if (index > -1) {
      this.children.splice(index, 1);
    }
  }

  getChild(index: number): TopicComponent | null {
    return this.children[index] || null;
  }

  operation(): void {
    console.log(`Topic: ${this.topic.title}`);
    this.children.forEach(child => child.operation());
  }

  getTopic(): ITopic {
    return this.topic;
  }

  getChildren(): TopicComponent[] {
    return this.children;
  }

  toTreeNode(): ITopicTreeNode {
    return {
      topic: this.topic,
      children: this.children.map(child => (child as TopicComposite).toTreeNode())
    };
  }
}

// Leaf implementation for topics without children
export class TopicLeaf extends TopicComponent {
  private topic: ITopic;

  constructor(topic: ITopic) {
    super();
    this.topic = topic;
  }

  add(component: TopicComponent): void {
    throw new Error('Cannot add to a leaf node');
  }

  remove(component: TopicComponent): void {
    throw new Error('Cannot remove from a leaf node');
  }

  getChild(index: number): TopicComponent | null {
    return null;
  }

  operation(): void {
    console.log(`Leaf Topic: ${this.topic.title}`);
  }

  getTopic(): ITopic {
    return this.topic;
  }

  getChildren(): TopicComponent[] {
    return [];
  }
}
