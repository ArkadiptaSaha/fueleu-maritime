import { Router, Request, Response } from 'express';
import { ComplianceRepositoryPg } from '../../../outbound/postgres/ComplianceRepositoryPg';
import { RouteRepositoryPg } from '../../../outbound/postgres/RouteRepositoryPg';
import { ComputeCB } from '../../../../core/application/use-cases/ComputeCB';
import db from '../../../../infrastructure/db/client';

const router = Router();
const complianceRepo = new ComplianceRepositoryPg(db);
const routeRepo = new RouteRepositoryPg(db);
const computeCB = new ComputeCB(complianceRepo, routeRepo);

router.get('/cb', async (req: Request, res: Response) => {
  try {
    const { shipId, year } = req.query;
    if (!shipId || !year) return res.status(400).json({ error: 'shipId and year required' });
    const cb = await computeCB.execute({ shipId: shipId as string, year: parseInt(year as string) });
    res.json({ data: cb });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/adjusted-cb', async (req: Request, res: Response) => {
  try {
    const { shipId, year } = req.query;
    if (!shipId || !year) return res.status(400).json({ error: 'shipId and year required' });
    const adjusted = await complianceRepo.getAdjustedCB(shipId as string, parseInt(year as string));
    if (!adjusted) return res.status(404).json({ error: 'No compliance record found. Call /compliance/cb first.' });
    res.json({ data: adjusted });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;