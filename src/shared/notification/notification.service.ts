import { Inject, Injectable } from '@nestjs/common';
import { INotificationProvider } from './interfaces/notification.provider.interface';
import { INotificationService } from './interfaces/notification.service.interface';

@Injectable()
export class NotificationService implements INotificationService {
  constructor(
    @Inject(INotificationProvider)
    private readonly notificationProvider: INotificationProvider,
  ) {}

  async sendOtp(mobileNumber: string, otp: string): Promise<void> {
    const message = `Your OTP code is: ${otp}`;
    await this.notificationProvider.send(mobileNumber, message);
  }
}
