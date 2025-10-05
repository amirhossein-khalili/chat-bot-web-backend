import { User, UserDocument } from '../schemas/user.schema';

export const IUserService = Symbol('IUserService');

export interface IUserService {
  findByMobileNumber(mobileNumber: string): Promise<UserDocument | null>;
  create(data: { mobileNumber: string }): Promise<UserDocument>;
  updateLastLogin(id: string): Promise<void>;
  findById(id: string): Promise<UserDocument | null>;
}
