import { TopicVersionFactory } from '../models/abstract';
import { Topic, TopicVersion } from '../models/Topic';
import { ITopic } from '../interfaces';

export class ConcreteTopicVersionFactory extends TopicVersionFactory {
  createVersion(originalTopic: ITopic, updates: Partial<ITopic>, versionNotes?: string): ITopic {
    // Create a version snapshot of the current topic
    const versionSnapshot = new TopicVersion(originalTopic, versionNotes);
    
    // Apply updates to create new version
    const updatedTopic = new Topic(
      updates.title || originalTopic.title,
      updates.description || originalTopic.description,
      updates.content || originalTopic.content,
      originalTopic.authorId,
      updates.parentTopicId !== undefined ? updates.parentTopicId : originalTopic.parentTopicId
    );

    // Set the new version number
    updatedTopic.version = originalTopic.version + 1;
    updatedTopic.id = originalTopic.id; // Keep the same ID
    
    return updatedTopic;
  }
}
