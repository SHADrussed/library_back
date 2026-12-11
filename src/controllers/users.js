import User, {userFields} from '../models/user.js';
import Book from '../models/book.js';
import {id,payload,requireEntity} from '../middleware/input.js';

export const list = async (_req,res) => res.json(await User.find());
export const create = async (req,res) => res.status(201).json(await User.create(payload(req.body,userFields)));
export const get = async (req,res) => res.json(requireEntity(await User.findById(id(req.params.user_id)),'User'));
export async function patch(req,res) {
  const userId = id(req.params.user_id);
  const fields = payload(req.body,userFields,true);
  const user = await User.findByIdAndUpdate(userId,{$set:fields},{new:true,runValidators:true});
  res.json(requireEntity(user,'User'));
}
export const remove = async (req,res) => res.json(requireEntity(await User.findByIdAndDelete(id(req.params.user_id)),'User'));

export async function listBooks(req,res) {
  const user = await User.findById(id(req.params.user_id)).populate('books');
  res.json(requireEntity(user,'User').books);
}
async function setLoan(req,res,borrow) {
  const userId = id(req.params.user_id);
  const bookId = id(req.params.book_id);
  requireEntity(await Book.exists({_id:bookId}),'Book');
  const update = borrow ? {$addToSet:{books:bookId}} : {$pull:{books:bookId}};
  const user = await User.findByIdAndUpdate(userId,update,{new:true,runValidators:true});
  res.json(requireEntity(user,'User'));
}
export const borrow = (req,res) => setLoan(req,res,true);
export const returnBook = (req,res) => setLoan(req,res,false);
