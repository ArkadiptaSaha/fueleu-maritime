import { Router, Request, Response } from 'express';
import { GetAllRoutes, SetBaseline, GetComparison } from '../../../core/application/routeUseCases';
import { RouteRepository } from '../../../core/ports/repositories';

export function createRouteRouter(routeRepo: RouteRepository): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response) => {
    try {
      const routes = await new GetAllRoutes(routeRepo).execute();
      res.json({ data: routes });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post('/:id/baseline', async (req: Request, res: Response) => {
    try {
      const route = await new SetBaseline(routeRepo).execute(req.params.id);
      res.json({ data: route });
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  router.get('/comparison', async (_req: Request, res: Response) => {
    try {
      const comparison = await new GetComparison(routeRepo).execute();
      res.json({ data: comparison });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}
