import { Router } from 'express';
import { getCustomers, addCustomer, updateCustomer, deleteCustomer } from '../controllers/customerController';
import { customerLogin } from '../controllers/customerController';

import { authenticateToken } from '../middleware/authMiddleware';
import { customerRegister } from '../controllers/customerAuthController';
import { customerAuthCheck } from '../controllers/customerAuthController';
import { authenticateClientToken } from '../middleware/authClientMiddleware';

const router = Router();

router.post('/getcustomer', getCustomers)
router.post('/register', customerRegister);
router.post('/login', customerLogin);
router.get('/me', authenticateClientToken, customerAuthCheck); // Protected routerouter.get('/', authenticateToken, getCustomers);
router.post('/', authenticateToken, addCustomer);
router.put('/:id', authenticateToken, updateCustomer);
router.delete('/:id', authenticateToken, deleteCustomer);

export default router;