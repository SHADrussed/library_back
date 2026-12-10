import mongoose from 'mongoose';
import {HttpError} from './errors.js';

export function id(value) {
  if (!mongoose.isObjectIdOrHexString(value)) throw new HttpError(404,'Entity not found');
  return value;
}
export function requireEntity(entity, name) {
  if (!entity) throw new HttpError(404,`${name} not found`);
  return entity;
}
export function payload(body, fields, partial=false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400,'Expected a JSON object');
  const keys = Object.keys(body);
  if (!keys.length) throw new HttpError(400,'Request body is empty');
  if (keys.some(key => !Object.hasOwn(fields,key))) throw new HttpError(400,'Unknown field');
  const result = {};
  for (const [key, constraint] of Object.entries(fields)) {
    if (!Object.hasOwn(body,key) && partial) continue;
    const value = body[key];
    if (constraint === 'number') {
      if (!Number.isFinite(value)) throw new HttpError(400,`${key} must be a number`);
      result[key] = value;
    } else {
      const [min,max] = constraint;
      const str = typeof value === 'string' ? value.trim() : '';
      if (str.length < min || str.length > max) throw new HttpError(400,`${key} must be a string of length ${min}–${max}`);
      result[key] = str;
    }
  }
  return result;
}
