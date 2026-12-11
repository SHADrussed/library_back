import {Router} from 'express';
import * as users from '../controllers/users.js';

const router = Router();
router.route('/').get(users.list).post(users.create);
router.route('/:user_id').get(users.get).patch(users.patch).delete(users.remove);
router.get('/:user_id/books',users.listBooks);
router.route('/:user_id/books/:book_id').put(users.borrow).delete(users.returnBook);
export default router;
