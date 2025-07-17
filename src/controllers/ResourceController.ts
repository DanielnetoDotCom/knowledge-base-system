import { Request, Response, NextFunction } from 'express';
import { ResourceService } from '../services/ResourceService';
import { AuthenticatedRequest } from '../middleware/auth';
import { ICreateResourceRequest, ResourceType } from '../interfaces';

export class ResourceController {
  constructor(private resourceService: ResourceService) {}

  createResource = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const resourceData: ICreateResourceRequest = req.body;
      
      if (!resourceData.title || !resourceData.description || !resourceData.url || !resourceData.type || !resourceData.topicId) {
        return res.status(400).json({ error: 'Title, description, url, type, and topicId are required' });
      }

      const resource = this.resourceService.createResource(resourceData, req.user.userId);
      res.status(201).json({ resource });
    } catch (error) {
      next(error);
    }
  };

  updateResource = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Resource ID is required' });
      }
      
      const updates = req.body;

      const resource = this.resourceService.updateResource(id, updates);
      res.json({ resource });
    } catch (error) {
      next(error);
    }
  };

  deleteResource = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Resource ID is required' });
      }
      
      const result = this.resourceService.deleteResource(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getResourceById = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Resource ID is required' });
      }
      
      const resource = this.resourceService.getResourceById(id);
      res.json({ resource });
    } catch (error) {
      next(error);
    }
  };

  getAllResources = (req: Request, res: Response, next: NextFunction) => {
    try {
      const resources = this.resourceService.getAllResources();
      res.json({ resources });
    } catch (error) {
      next(error);
    }
  };

  getResourcesByTopic = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { topicId } = req.params;
      if (!topicId) {
        return res.status(400).json({ error: 'Topic ID is required' });
      }
      
      const resources = this.resourceService.getResourcesByTopic(topicId);
      res.json({ resources });
    } catch (error) {
      next(error);
    }
  };

  getResourcesByType = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { type } = req.params;
      
      if (!Object.values(ResourceType).includes(type as ResourceType)) {
        return res.status(400).json({ error: 'Invalid resource type' });
      }

      const resources = this.resourceService.getResourcesByType(type as ResourceType);
      res.json({ resources });
    } catch (error) {
      next(error);
    }
  };

  getResourcesByAuthor = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { authorId } = req.params;
      if (!authorId) {
        return res.status(400).json({ error: 'Author ID is required' });
      }
      
      const resources = this.resourceService.getResourcesByAuthor(authorId);
      res.json({ resources });
    } catch (error) {
      next(error);
    }
  };

  getResourcesRecursive = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { topicId } = req.params;
      if (!topicId) {
        return res.status(400).json({ error: 'Topic ID is required' });
      }
      
      const resources = this.resourceService.getResourcesRecursive(topicId);
      res.json({ resources });
    } catch (error) {
      next(error);
    }
  };

  searchResources = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q } = req.query;
      
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: 'Search query is required' });
      }

      const resources = this.resourceService.searchResources(q);
      res.json({ resources });
    } catch (error) {
      next(error);
    }
  };

  getResourceStats = (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = this.resourceService.getResourceStats();
      res.json({ stats });
    } catch (error) {
      next(error);
    }
  };
}
