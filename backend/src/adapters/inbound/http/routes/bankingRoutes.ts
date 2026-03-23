import { Router, Request, Response } from 'express';
import { BankingRepositoryPg } from '../../../outbound/postgres/BankingRepositoryPg';
import { ComplianceRepositoryPg } from '../../../outbound/postgres/ComplianceRepositoryPg';
import { BankSurplus } from '../../../../core/application/use-cases/BankSurplus';
import { ApplyBanked } from '../../../../core/application/use-cases/ApplyBanked';
import db from '../../../../infrastructure/db/client';

const router = Router();
const bankingRepo = new BankingRepositoryPg(db);
const complianceRepo = new ComplianceRepositoryPg(db);
const bankSurplusUC = new BankSurplus(bankingRepo, complianceRepo);
const applyBankedUC = new ApplyBanked(bankingRepo, complianceRepo);

router.get('/records', async (req: Request, res: Response) => {
  try {
    const { shipId, year } = req.query;
    if (!shipId || !year) return res.status(400).json({ error: 'shipId and year required' });
    const records = await bankingRepo.findByShipAndYear(shipId as string, parseInt(year as string));
    const total = await bankingRepo.getTotalBanked(shipId as string, parseInt(year as string));
    res.json({ data: records, totalBanked: total });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/bank', async (req: Request, res: Response) => {
  try {
    const { shipId, year, amount } = req.body;
    if (!shipId || !year || !amount) return res.status(400).json({ error: 'shipId, year, amount required' });
    const result = await bankSurplusUC.execute({ shipId, year: parseInt(year), amount: parseFloat(amount) });
    res.json({ data: result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/apply', async (req: Request, res: Response) => {
  try {
    const { shipId, year, amount } = req.body;
    if (!shipId || !year || !amount) return res.status(400).json({ error: 'shipId, year, amount required' });
    const result = await applyBankedUC.execute({ shipId, year: parseInt(year), amount: parseFloat(amount) });
    res.json({ data: result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;