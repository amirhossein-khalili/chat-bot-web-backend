import { FilterQuery } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';

export const IUserRepository = Symbol('IUserRepository');

export interface IUserRepository {
  findOne(filter: FilterQuery<UserDocument>): Promise<UserDocument | null>;
  create(user: Partial<User>): Promise<UserDocument>;
  update(id: string, update: Partial<User>): Promise<void>;
}
