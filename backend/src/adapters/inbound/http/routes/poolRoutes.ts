import { Router, Request, Response } from 'express';
import { PoolRepositoryPg } from '../../../outbound/postgres/PoolRepositoryPg';
import { CreatePool } from '../../../../core/application/use-cases/CreatePool';
import db from '../../../../infrastructure/db/client';

const router = Router();
const poolRepo = new PoolRepositoryPg(db);
const createPoolUC = new CreatePool(poolRepo);

router.post('/', async (req: Request, res: Response) => {
  try {
    const { year, members } = req.body;
    if (!year || !members || !Array.isArray(members)) {
      return res.status(400).json({ error: 'year and members[] required' });
    }
    const result = await createPoolUC.execute({ year: parseInt(year), members });
    res.status(201).json({ data: result });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const pool = await poolRepo.findById(req.params.id);
    if (!pool) return res.status(404).json({ error: 'Pool not found' });
    const members = await poolRepo.findMembersByPool(req.params.id);
    res.json({ data: { ...pool, members } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;