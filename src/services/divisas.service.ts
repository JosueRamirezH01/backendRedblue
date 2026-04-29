import { db } from '../config/database';
import { divisas } from '../models/schema';

export const getAllDivisas = async () => {
  return await db.select().from(divisas);
};