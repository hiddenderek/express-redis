import { Router, Request, Response } from 'express';

const router = Router();

// Health check endpoint
router.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Basic hello world endpoint
router.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Welcome to Express Redis API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      users: {
        getAll: 'GET /api/users',
        getById: 'GET /api/users/:id',
        create: 'POST /api/users',
        update: 'PUT /api/users/:id',
        delete: 'DELETE /api/users/:id'
      },
      cache: {
        get: 'GET /api/cache/:key',
        set: 'POST /api/cache',
        update: 'PUT /api/cache/:key',
        delete: 'DELETE /api/cache/:key',
        getAll: 'GET /api/cache'
      }
    }
  });
});

// API info endpoint
router.get('/info', (req: Request, res: Response) => {
  res.json({
    success: true,
    service: 'Express Redis API',
    version: '1.0.0',
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

export default router;
