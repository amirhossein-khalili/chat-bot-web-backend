import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Otp, OtpDocument } from './schemas/otp.schema';
import { IOtpRepository } from './interfaces/otp.repository.interface';

@Injectable()
export class OtpRepository implements IOtpRepository {
  constructor(
    @InjectModel(Otp.name) private readonly otpModel: Model<OtpDocument>,
  ) {}

  async create(otp: Partial<Otp>): Promise<Otp> {
    const newOtp = new this.otpModel(otp);
    return newOtp.save();
  }

  async findOne(filter: Partial<Otp>): Promise<Otp | null> {
    return this.otpModel.findOne(filter).exec();
  }

  async delete(filter: Partial<Otp>): Promise<void> {
    await this.otpModel.deleteOne(filter).exec();
  }

  async count(filter: Partial<Otp>): Promise<number> {
    return this.otpModel.countDocuments(filter).exec();
  }
}
