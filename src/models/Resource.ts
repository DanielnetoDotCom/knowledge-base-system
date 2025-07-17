import { v4 as uuidv4 } from 'uuid';
import { IResource, ResourceType } from '../interfaces';
import { BaseEntity } from './abstract';

export class Resource extends BaseEntity implements IResource {
  public title: string;
  public description: string;
  public url: string;
  public type: ResourceType;
  public topicId: string;
  public authorId: string;

  constructor(
    title: string,
    description: string,
    url: string,
    type: ResourceType,
    topicId: string,
    authorId: string
  ) {
    super(uuidv4());
    this.title = title;
    this.description = description;
    this.url = url;
    this.type = type;
    this.topicId = topicId;
    this.authorId = authorId;
  }

  update(updates: Partial<Pick<IResource, 'title' | 'description' | 'url' | 'type'>>): void {
    if (updates.title) this.title = updates.title;
    if (updates.description) this.description = updates.description;
    if (updates.url) this.url = updates.url;
    if (updates.type) this.type = updates.type;
    this.updateTimestamp();
  }
}
