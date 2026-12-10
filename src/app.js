import express from 'express';
import cors from 'cors';
import users from './routes/users.js';
import books from './routes/books.js';
import {errorHandler,notFound} from './middleware/errors.js';

const localOrigin = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/;
const app = express();
app.disable('x-powered-by');
app.use((req,_res,next) => { console.log(`${req.method} ${req.originalUrl}`); next(); });
app.use(cors({ origin:localOrigin }));
app.use(express.json());
app.use('/users',users);
app.use('/books',books);
app.use(notFound);
app.use(errorHandler);
export default app;
