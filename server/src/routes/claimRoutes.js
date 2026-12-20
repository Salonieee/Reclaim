import { Router } from 'express';
import { listMyClaims, decideClaim } from '../controllers/claimController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/mine', listMyClaims);
router.patch('/:id', decideClaim);

export default router;
