import mongoose from 'mongoose';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function notFound(_req, _res, next) {
  next(new HttpError(404,'Route not found'));
}
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) { next(error); return; }
  if (error instanceof HttpError) return res.status(error.status).json({message:error.message});
  if (error instanceof mongoose.Error.ValidationError || error.type === 'entity.parse.failed') {
    return res.status(400).json({message: error.type === 'entity.parse.failed' ? 'Invalid JSON body' : error.message});
  }
  if (error.type === 'entity.too.large') return res.status(413).json({message:'Request body too large'});
  return res.status(500).json({message:'Internal server error'});
}
