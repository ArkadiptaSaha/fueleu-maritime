import { Router, Request, Response } from 'express';
import { CreatePool } from '../../../core/application/poolingUseCases';
import { PoolRepository } from '../../../core/ports/repositories';

export function createPoolRouter(poolRepo: PoolRepository): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    const { year, members } = req.body;
    if (!year || !Array.isArray(members) || members.length < 2) {
      return res.status(400).json({ error: 'year and at least 2 members are required' });
    }
    try {
      const pool = await new CreatePool(poolRepo).execute(Number(year), members);
      res.json({ data: pool });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}
