import { Request, Response, NextFunction } from 'express';
import { TopicService } from '../services/TopicService';
import { AuthenticatedRequest } from '../middleware/auth';
import { ICreateTopicRequest, IUpdateTopicRequest } from '../interfaces';

export class TopicController {
  constructor(private topicService: TopicService) {}

  createTopic = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const topicData: ICreateTopicRequest = req.body;
      
      if (!topicData.title || !topicData.description || !topicData.content) {
        return res.status(400).json({ error: 'Title, description, and content are required' });
      }

      const topic = this.topicService.createTopic(topicData, req.user.userId);
      res.status(201).json({ topic });
    } catch (error) {
      next(error);
    }
  };

  updateTopic = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Topic ID is required' });
      }
      
      const updates: IUpdateTopicRequest = req.body;

      const topic = this.topicService.updateTopic(id, updates, req.user.userId);
      res.json({ topic });
    } catch (error) {
      next(error);
    }
  };

  deleteTopic = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Topic ID is required' });
      }
      
      const result = this.topicService.deleteTopic(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getTopicById = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Topic ID is required' });
      }
      
      const topic = this.topicService.getTopicById(id);
      res.json({ topic });
    } catch (error) {
      next(error);
    }
  };

  getAllTopics = (req: Request, res: Response, next: NextFunction) => {
    try {
      const topics = this.topicService.getAllTopics();
      res.json({ topics });
    } catch (error) {
      next(error);
    }
  };

  getRootTopics = (req: Request, res: Response, next: NextFunction) => {
    try {
      const topics = this.topicService.getRootTopics();
      res.json({ topics });
    } catch (error) {
      next(error);
    }
  };

  getTopicsByParent = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { parentId } = req.params;
      const topics = this.topicService.getTopicsByParent(parentId === 'null' ? undefined : parentId);
      res.json({ topics });
    } catch (error) {
      next(error);
    }
  };

  getTopicTree = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { rootId } = req.query;
      const tree = this.topicService.getTopicTree(rootId as string);
      res.json({ tree });
    } catch (error) {
      next(error);
    }
  };

  getTopicSubtree = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Topic ID is required' });
      }
      
      const subtree = this.topicService.getTopicSubtree(id);
      res.json({ subtree });
    } catch (error) {
      next(error);
    }
  };

  findShortestPath = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { fromId, toId } = req.query;
      
      if (!fromId || !toId) {
        return res.status(400).json({ error: 'fromId and toId parameters are required' });
      }

      const result = this.topicService.findShortestPath(fromId as string, toId as string);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getPathToRoot = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Topic ID is required' });
      }
      
      const path = this.topicService.getPathToRoot(id);
      res.json({ path });
    } catch (error) {
      next(error);
    }
  };

  getTopicVersions = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Topic ID is required' });
      }
      
      const versions = this.topicService.getTopicVersions(id);
      res.json({ versions });
    } catch (error) {
      next(error);
    }
  };

  getTopicVersion = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id, version } = req.params;
      if (!id || !version) {
        return res.status(400).json({ error: 'Topic ID and version are required' });
      }
      
      const versionNumber = parseInt(version, 10);
      
      if (isNaN(versionNumber)) {
        return res.status(400).json({ error: 'Invalid version number' });
      }

      const topicVersion = this.topicService.getTopicVersion(id, versionNumber);
      res.json({ version: topicVersion });
    } catch (error) {
      next(error);
    }
  };

  searchTopics = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q } = req.query;
      
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: 'Search query is required' });
      }

      const topics = this.topicService.searchTopics(q);
      res.json({ topics });
    } catch (error) {
      next(error);
    }
  };

  getTopicStats = (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = this.topicService.getTopicStats();
      res.json({ stats });
    } catch (error) {
      next(error);
    }
  };
}
