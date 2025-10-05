import { Inject, Injectable } from '@nestjs/common';
import { User, UserDocument } from './schemas/user.schema';
import { IUserRepository } from './interfaces/user.repository.interface';
import { IUserService } from './interfaces/user.service.interface';

@Injectable()
export class UserService implements IUserService {
  constructor(
    @Inject(IUserRepository) private readonly userRepository: IUserRepository,
  ) {}

  async findByMobileNumber(mobileNumber: string): Promise<UserDocument | null> {
    return this.userRepository.findOne({ mobileNumber });
  }

  async create(data: { mobileNumber: string }): Promise<UserDocument> {
    return this.userRepository.create(data);
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userRepository.update(id, { lastLoginAt: new Date() });
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userRepository.findOne({ _id :id });
  }
}
