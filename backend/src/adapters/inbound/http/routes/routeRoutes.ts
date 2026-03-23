import { Router, Request, Response } from 'express';
import { RouteRepositoryPg } from '../../../outbound/postgres/RouteRepositoryPg';
import db from '../../../../infrastructure/db/client';

const router = Router();
const repo = new RouteRepositoryPg(db);

router.get('/', async (req: Request, res: Response) => {
  try {
    const { vesselType, fuelType, year } = req.query;
    const routes = await repo.findAll({
      vesselType: vesselType as string,
      fuelType: fuelType as string,
      year: year ? parseInt(year as string) : undefined,
    });
    res.json({ data: routes, count: routes.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/comparison', async (_req: Request, res: Response) => {
  try {
    const results = await repo.getComparison();
    res.json({ data: results, count: results.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:routeId/baseline', async (req: Request, res: Response) => {
  try {
    const { routeId } = req.params;
    const route = await repo.setBaseline(routeId);
    res.json({ data: route, message: `Route ${routeId} set as baseline` });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;