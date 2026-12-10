import mongoose from 'mongoose';

export const bookFields = {title: [2,20], author: [2,20], year: 'number'};
const schema = new mongoose.Schema({
  title: {type:String, required:true, trim:true, minlength:2, maxlength:20},
  author: {type:String, required:true, trim:true, minlength:2, maxlength:20},
  year: {type:Number, required:true, validate:Number.isFinite},
}, {versionKey:false});
export default mongoose.model('Book', schema);
