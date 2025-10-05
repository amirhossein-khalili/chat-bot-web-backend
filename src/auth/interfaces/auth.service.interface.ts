import { User } from 'src/user/schemas/user.schema';

export const IAuthService = Symbol('IAuthService');

export interface IAuthService {
  requestOtp(mobileNumber: string): Promise<void>;
  verifyOtpAndLogin(
    mobileNumber: string,
    code: string,
  ): Promise<{ accessToken: string }>;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}
