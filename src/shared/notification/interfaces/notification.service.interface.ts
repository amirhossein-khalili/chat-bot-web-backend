export const INotificationService = Symbol('INotificationService');

export interface INotificationService {
  sendOtp(mobileNumber: string, otp: string): Promise<void>;
}
