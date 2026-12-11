import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is required: configure .env using .env.example.');
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(uri,{serverSelectionTimeoutMS:5000});
    const server = app.listen(3005,'127.0.0.1',() => console.log('Library API on http://127.0.0.1:3005'));
    server.on('error',async error => {
      console.error(`Server failed to listen: ${error.code ?? 'unknown error'}`);
      await mongoose.disconnect();
      process.exitCode = 1;
    });
  } catch {
    console.error('Unable to connect to MongoDB. Check MONGODB_URI and database availability.');
    process.exitCode = 1;
  }
}
