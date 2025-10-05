import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IUserService } from '../user/interfaces/user.service.interface';
import { IOtpService } from '../otp/interfaces/otp.service.interface';
import { INotificationService } from '../shared/notification/interfaces/notification.service.interface';
import {
  IAuthService,
  LoginResponse,
} from './interfaces/auth.service.interface'; // Import LoginResponse
import { UserDocument } from 'src/user/schemas/user.schema';

@Injectable()
export class AuthService implements IAuthService {
  constructor(
    @Inject(IUserService) private readonly userService: IUserService,
    @Inject(IOtpService) private readonly otpService: IOtpService,
    @Inject(INotificationService)
    private readonly notificationService: INotificationService,
    private readonly jwtService: JwtService,
  ) {}

  async requestOtp(mobileNumber: string): Promise<void> {
    const otp = await this.otpService.createOtp(mobileNumber);
    await this.notificationService.sendOtp(mobileNumber, otp);
  }

  // --- FIX: This function now returns the full LoginResponse type ---
  async verifyOtpAndLogin(
    mobileNumber: string,
    code: string,
  ): Promise<LoginResponse> {
    const isValid = await this.otpService.verifyOtp(mobileNumber, code);
    if (!isValid) {
      throw new UnauthorizedException('Invalid OTP');
    }

    let user: UserDocument =
      await this.userService.findByMobileNumber(mobileNumber);
    if (!user) {
      user = await this.userService.create({ mobileNumber });
    }

    await this.userService.updateLastLogin(user.id);

    const payload = { sub: user.id, mobileNumber: user.mobileNumber };
    const accessToken = await this.jwtService.signAsync(payload);

    // --- FIX: Return the accessToken AND the user object ---
    return { accessToken, user };
  }
}
