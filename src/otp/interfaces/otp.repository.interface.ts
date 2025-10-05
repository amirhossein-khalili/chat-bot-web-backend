import { Otp } from '../schemas/otp.schema';

export const IOtpRepository = Symbol('IOtpRepository');

export interface IOtpRepository {
  create(otp: Partial<Otp>): Promise<Otp>;
  findOne(filter: Partial<Otp>): Promise<Otp | null>;
  delete(filter: Partial<Otp>): Promise<void>;
  count(filter: Partial<Otp>): Promise<number>;
}
