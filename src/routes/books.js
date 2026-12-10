import {Router} from 'express';
import * as books from '../controllers/books.js';

const router = Router();
router.route('/').get(books.list).post(books.create);
router.route('/:book_id').get(books.get).patch(books.patch).delete(books.remove);
export default router;
