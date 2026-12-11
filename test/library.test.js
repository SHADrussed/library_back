import assert from 'node:assert/strict';
import {once} from 'node:events';
import test from 'node:test';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Book from '../src/models/book.js';

async function open(t) {
  const server = app.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  return async (method,path,status,body,headers={}) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
      method, headers: body === undefined ? headers : {'content-type':'application/json',...headers},
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const data = await response.json();
    assert.equal(response.status,status,JSON.stringify(data));
    return {data,response};
  };
}

test('invalid input, missing routes, allowed CORS and handled database errors', async t => {
  const request = await open(t);
  await request('POST','/users',400,{firstName:'A',lastName:'Smith',username:'alice'});
  await request('POST','/books',400,{title:'Dune',author:'Frank Herbert',year:'1965'});
  await request('PATCH','/books/507f1f77bcf86cd799439011',400,{year:null});
  await request('GET','/users/not-an-id',404);
  const {response,data} = await request('GET','/missing?a=1',404,undefined,{origin:'http://localhost:5173'});
  assert.equal(response.headers.get('access-control-allow-origin'),'http://localhost:5173');
  assert.match(data.message,/not found/i);
  t.mock.method(Book,'find',async () => { throw new Error('test internal error'); });
  const result = await request('GET','/books',500);
  assert.deepEqual(result.data,{message:'Internal server error'});
  await request('GET','/missing',404);
});

test('MongoDB CRUD and loans', {skip:!process.env.TEST_MONGODB_URI}, async t => {
  await mongoose.connect(process.env.TEST_MONGODB_URI,{dbName:`skypro_library_test_${process.pid}_${Date.now()}`,serverSelectionTimeoutMS:5000});
  t.after(async () => { try { await mongoose.connection.dropDatabase(); } finally { await mongoose.disconnect(); } });
  const request = await open(t);
  const {data:user} = await request('POST','/users',201,{firstName:'Alice',lastName:'Smith',username:'alice'});
  const {data:book} = await request('POST','/books',201,{title:'Dune',author:'Frank Herbert',year:1965});
  const u = '/users/'+user._id, b = '/books/'+book._id;
  assert.equal((await request('GET','/users',200)).data[0]._id,user._id);
  assert.equal((await request('GET',u,200)).data.firstName,'Alice');
  assert.equal((await request('PATCH',u,200,{firstName:'Ally'})).data.firstName,'Ally');
  assert.equal((await request('GET','/books',200)).data[0]._id,book._id);
  assert.equal((await request('GET',b,200)).data.year,1965);
  assert.equal((await request('PATCH',b,200,{year:1966})).data.year,1966);
  assert.deepEqual((await request('PUT',u+'/books/'+book._id,200)).data.books,[book._id]);
  assert.deepEqual((await request('PUT',u+'/books/'+book._id,200)).data.books,[book._id]);
  assert.equal((await request('GET',u+'/books',200)).data[0]._id,book._id);
  assert.deepEqual((await request('DELETE',u+'/books/'+book._id,200)).data.books,[]);
  await request('GET',b,200);
  await request('PUT',u+'/books/'+book._id,200);
  await request('DELETE',b,200);
  assert.deepEqual((await request('GET',u+'/books',200)).data,[]);
  await request('GET',b,404);
  await request('DELETE',u,200);
  await request('GET',u,404);
});
