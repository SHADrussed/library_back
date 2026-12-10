import Book,{bookFields} from '../models/book.js';
import User from '../models/user.js';
import {id,payload,requireEntity} from '../middleware/input.js';

export const list = async (_req,res) => res.json(await Book.find());
export const create = async (req,res) => res.status(201).json(await Book.create(payload(req.body,bookFields)));
export const get = async (req,res) => res.json(requireEntity(await Book.findById(id(req.params.book_id)),'Book'));
export async function patch(req,res) {
  const bookId = id(req.params.book_id);
  const fields = payload(req.body,bookFields,true);
  const book = await Book.findByIdAndUpdate(bookId,{$set:fields},{new:true,runValidators:true});
  res.json(requireEntity(book,'Book'));
}
export async function remove(req,res) {
  const bookId = id(req.params.book_id);
  const book = requireEntity(await Book.findByIdAndDelete(bookId),'Book');
  await User.updateMany({books:bookId},{$pull:{books:bookId}});
  res.json(book);
}
