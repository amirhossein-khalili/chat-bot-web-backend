import { Module } from '@nestjs/common';
import { ConsoleNotificationProvider } from './providers/console-notification.provider';
import { NotificationService } from './notification.service';
import { INotificationService } from './interfaces/notification.service.interface';
import { INotificationProvider } from './interfaces/notification.provider.interface';

@Module({
  providers: [
    {
      provide: INotificationProvider,
      useClass: ConsoleNotificationProvider,
    },
    {
      provide: INotificationService,
      useClass: NotificationService,
    },
  ],
  exports: [INotificationService],
})
export class NotificationModule {}
