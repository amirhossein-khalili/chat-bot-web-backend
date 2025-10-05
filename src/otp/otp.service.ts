import {
  Inject,
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { IOtpRepository } from './interfaces/otp.repository.interface';
import { IOtpService } from './interfaces/otp.service.interface';

@Injectable()
export class OtpService implements IOtpService {
  constructor(
    @Inject(IOtpRepository) private readonly otpRepository: IOtpRepository,
    private readonly configService: ConfigService,
  ) {}

  async createOtp(mobileNumber: string): Promise<string> {
    const otpCount = await this.otpRepository.count({ mobileNumber });
    const maxRetries = this.configService.get<number>('OTP_MAX_RETRIES');

    if (otpCount >= maxRetries) {
      throw new ConflictException(
        'Maximum OTP retries reached. Please try again later.',
      );
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const expiresIn = this.configService.get<number>('OTP_EXPIRES_IN_MINUTES');
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expiresIn);

    await this.otpRepository.create({ mobileNumber, code, expiresAt });
    return code;
  }

  async verifyOtp(mobileNumber: string, code: string): Promise<boolean> {
    const otp = await this.otpRepository.findOne({ mobileNumber, code });

    if (!otp || otp.expiresAt < new Date()) {
      throw new NotFoundException('Invalid or expired OTP.');
    }

    await this.otpRepository.delete({ mobileNumber, code });
    return true;
  }
}
