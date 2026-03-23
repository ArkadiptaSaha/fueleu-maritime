import { Router, Request, Response } from 'express';
import { BankSurplus, ApplyBanked, GetBankRecords } from '../../../core/application/bankingUseCases';
import { RouteRepository, BankRepository } from '../../../core/ports/repositories';

export function createBankingRouter(
  routeRepo: RouteRepository,
  bankRepo: BankRepository
): Router {
  const router = Router();

  router.get('/records', async (req: Request, res: Response) => {
    const { shipId, year } = req.query;
    if (!shipId || !year) {
      return res.status(400).json({ error: 'shipId and year are required' });
    }
    try {
      const result = await new GetBankRecords(bankRepo).execute(
        String(shipId),
        Number(year)
      );
      res.json({ data: result });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post('/bank', async (req: Request, res: Response) => {
    const { shipId, year } = req.body;
    if (!shipId || !year) {
      return res.status(400).json({ error: 'shipId and year are required' });
    }
    try {
      const result = await new BankSurplus(routeRepo, bankRepo).execute(
        String(shipId),
        Number(year)
      );
      res.json({ data: result });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post('/apply', async (req: Request, res: Response) => {
    const { shipId, year, amount } = req.body;
    if (!shipId || !year || amount === undefined) {
      return res.status(400).json({ error: 'shipId, year, and amount are required' });
    }
    try {
      const result = await new ApplyBanked(bankRepo).execute(
        String(shipId),
        Number(year),
        Number(amount)
      );
      res.json({ data: result });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}
