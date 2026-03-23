import { Router, Request, Response } from 'express';
import { ComputeCB, GetAdjustedCB } from '../../../core/application/complianceUseCases';
import {
  RouteRepository,
  ComplianceRepository,
  BankRepository,
} from '../../../core/ports/repositories';

export function createComplianceRouter(
  routeRepo: RouteRepository,
  complianceRepo: ComplianceRepository,
  bankRepo: BankRepository
): Router {
  const router = Router();

  router.get('/cb', async (req: Request, res: Response) => {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      return res.status(400).json({ error: 'shipId and year are required' });
    }
    try {
      const cb = await new ComputeCB(routeRepo, complianceRepo).execute(
        String(shipId),
        Number(year)
      );
      res.json({ data: cb });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.get('/adjusted-cb', async (req: Request, res: Response) => {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      return res.status(400).json({ error: 'shipId and year are required' });
    }
    try {
      const result = await new GetAdjustedCB(routeRepo, complianceRepo, bankRepo).execute(
        String(shipId),
        Number(year)
      );
      res.json({ data: result });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}
