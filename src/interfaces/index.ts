// Core interfaces for the Knowledge Base system

export interface IEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUser extends IEntity {
  username: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface ITopic extends IEntity {
  title: string;
  description: string;
  content: string;
  parentTopicId?: string;
  version: number;
  isActive: boolean;
  authorId: string;
}

export interface IResource extends IEntity {
  title: string;
  description: string;
  url: string;
  type: ResourceType;
  topicId: string;
  authorId: string;
}

export interface ITopicVersion extends ITopic {
  originalTopicId: string;
  versionNotes?: string;
}

export enum UserRole {
  ADMIN = 'admin',
  EDITOR = 'editor',
  VIEWER = 'viewer'
}

export enum ResourceType {
  VIDEO = 'video',
  ARTICLE = 'article',
  PDF = 'pdf',
  LINK = 'link'
}

export interface ITopicTreeNode {
  topic: ITopic;
  children: ITopicTreeNode[];
}

export interface IPathResult {
  path: ITopic[];
  distance: number;
}

export interface IAuthPayload {
  userId: string;
  username: string;
  role: UserRole;
}

export interface ILoginRequest {
  username: string;
  password: string;
}

export interface ICreateTopicRequest {
  title: string;
  description: string;
  content: string;
  parentTopicId?: string;
}

export interface IUpdateTopicRequest {
  title?: string;
  description?: string;
  content?: string;
  parentTopicId?: string;
  versionNotes?: string;
}

export interface ICreateResourceRequest {
  title: string;
  description: string;
  url: string;
  type: ResourceType;
  topicId: string;
}

export interface ICreateUserRequest {
  username: string;
  email: string;
  password: string;
  role: UserRole;
}
