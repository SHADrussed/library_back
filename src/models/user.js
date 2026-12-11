import mongoose from 'mongoose';

export const userFields = {firstName: [2,20], lastName: [2,20], username: [5,5]};
const fields = Object.fromEntries(Object.entries(userFields).map(([field,[minlength,maxlength]]) => [
  field, {type:String, required:true, trim:true, minlength, maxlength}
]));
const schema = new mongoose.Schema({
  ...fields,
  books: [{type: mongoose.Schema.Types.ObjectId, ref:'Book'}],
}, {versionKey:false});
export default mongoose.model('User', schema);
