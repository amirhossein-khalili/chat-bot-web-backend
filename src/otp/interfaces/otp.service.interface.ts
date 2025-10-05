export const IOtpService = Symbol('IOtpService');

export interface IOtpService {
  createOtp(mobileNumber: string): Promise<string>;
  verifyOtp(mobileNumber: string, code: string): Promise<boolean>;
}
