import { v4 as uuidv4 } from 'uuid';
import { ITopic, ITopicVersion } from '../interfaces';
import { BaseEntity } from './abstract';

export class Topic extends BaseEntity implements ITopic {
  public title: string;
  public description: string;
  public content: string;
  public parentTopicId?: string;
  public version: number;
  public isActive: boolean;
  public authorId: string;

  constructor(
    title: string,
    description: string,
    content: string,
    authorId: string,
    parentTopicId?: string
  ) {
    super(uuidv4());
    this.title = title;
    this.description = description;
    this.content = content;
    this.parentTopicId = parentTopicId;
    this.version = 1;
    this.isActive = true;
    this.authorId = authorId;
  }

  update(updates: Partial<Pick<ITopic, 'title' | 'description' | 'content' | 'parentTopicId'>>): void {
    if (updates.title) this.title = updates.title;
    if (updates.description) this.description = updates.description;
    if (updates.content) this.content = updates.content;
    if (updates.parentTopicId !== undefined) this.parentTopicId = updates.parentTopicId;
    this.updateTimestamp();
  }

  deactivate(): void {
    this.isActive = false;
    this.updateTimestamp();
  }

  incrementVersion(): void {
    this.version += 1;
    this.updateTimestamp();
  }
}

export class TopicVersion extends BaseEntity implements ITopicVersion {
  public title: string;
  public description: string;
  public content: string;
  public parentTopicId?: string;
  public version: number;
  public isActive: boolean;
  public authorId: string;
  public originalTopicId: string;
  public versionNotes?: string;

  constructor(originalTopic: ITopic, versionNotes?: string) {
    super(uuidv4());
    this.title = originalTopic.title;
    this.description = originalTopic.description;
    this.content = originalTopic.content;
    this.parentTopicId = originalTopic.parentTopicId;
    this.version = originalTopic.version;
    this.isActive = originalTopic.isActive;
    this.authorId = originalTopic.authorId;
    this.originalTopicId = originalTopic.id;
    this.versionNotes = versionNotes;
  }
}
