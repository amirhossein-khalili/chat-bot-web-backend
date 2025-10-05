import { Injectable, Logger } from '@nestjs/common';
import { INotificationProvider } from '../interfaces/notification.provider.interface';

@Injectable()
export class ConsoleNotificationProvider implements INotificationProvider {
  private readonly logger = new Logger(ConsoleNotificationProvider.name);

  async send(to: string, message: string): Promise<void> {
    this.logger.log(`Sending notification to ${to}: "${message}"`);
  }
}
