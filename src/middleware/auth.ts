import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/UserService';
import { RoleBasedAuthorizationStrategy } from '../auth/strategies';
import { UserRole } from '../interfaces';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    username: string;
    role: UserRole;
  };
}

export class AuthMiddleware {
  constructor(
    private userService: UserService,
    private authorizationStrategy: RoleBasedAuthorizationStrategy
  ) {}

  authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
      }

      const token = authHeader.substring(7);
      const payload = this.userService.verifyToken(token);
      
      if (!payload) {
        return res.status(401).json({ error: 'Invalid token' });
      }

      req.user = payload;
      next();
    } catch (error) {
      return res.status(401).json({ error: 'Authentication failed' });
    }
  };

  authorize = (action: string, resource?: string) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        if (!req.user) {
          return res.status(401).json({ error: 'Authentication required' });
        }

        const hasPermission = this.authorizationStrategy.authorize(
          req.user.role,
          action,
          resource
        );

        if (!hasPermission) {
          return res.status(403).json({ error: 'Insufficient permissions' });
        }

        next();
      } catch (error) {
        return res.status(403).json({ error: 'Authorization failed' });
      }
    };
  };

  requireRole = (requiredRole: UserRole) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        if (!req.user) {
          return res.status(401).json({ error: 'Authentication required' });
        }

        const roleHierarchy = {
          [UserRole.VIEWER]: 1,
          [UserRole.EDITOR]: 2,
          [UserRole.ADMIN]: 3
        };

        if (roleHierarchy[req.user.role] < roleHierarchy[requiredRole]) {
          return res.status(403).json({ error: 'Insufficient role permissions' });
        }

        next();
      } catch (error) {
        return res.status(403).json({ error: 'Role check failed' });
      }
    };
  };

  optionalAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const payload = this.userService.verifyToken(token);
        if (payload) {
          req.user = payload;
        }
      }
      next();
    } catch (error) {
      // Continue without authentication
      next();
    }
  };
}

export const errorHandler = (error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', error.message);
  console.error('Stack:', error.stack);

  if (res.headersSent) {
    return next(error);
  }

  // Handle specific error types
  if (error.message.includes('not found')) {
    return res.status(404).json({ error: error.message });
  }

  if (error.message.includes('already exists')) {
    return res.status(409).json({ error: error.message });
  }

  if (error.message.includes('Invalid') || error.message.includes('validation')) {
    return res.status(400).json({ error: error.message });
  }

  // Default server error
  res.status(500).json({ error: 'Internal server error' });
};

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
};

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
};
