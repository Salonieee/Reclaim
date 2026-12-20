import { Router } from 'express';
import * as items from '../controllers/itemController.js';
import { createClaim, listItemClaims } from '../controllers/claimController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', items.listItems);
router.post('/', requireAuth, items.createItem);
router.get('/mine', requireAuth, items.listMyItems);
router.get('/:id', items.getItem);
router.put('/:id', requireAuth, items.updateItem);
router.delete('/:id', requireAuth, items.deleteItem);
router.get('/:id/claims', requireAuth, listItemClaims);
router.post('/:id/claims', requireAuth, createClaim);

export default router;
